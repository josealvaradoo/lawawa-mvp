import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Types, type HydratedDocument, type Model } from 'mongoose';
import type { CreateDutyDto, DutyView, UpdateDutyDto } from './dto/duty.dto';
import { DUTY_LOCK_MODEL, type DutyLockModel } from './duty-lock.model';
import { DUTY_MODEL } from './duty.model';
import { Duty } from './duty.schema';
import { DutyOverlapError, DutiesRepository } from './duties.repository';

type DutyDocument = HydratedDocument<Duty>;
const LOCK_TIMEOUT_MS = 5_000;
const LOCK_WAIT_MS = 2_000;

function refToString(ref: unknown): string {
  if (typeof ref === 'string') {
    return ref;
  }
  if (ref instanceof Types.ObjectId) {
    return ref.toHexString();
  }
  if (ref && typeof ref === 'object' && '_id' in ref) {
    const nested = (ref as { _id: unknown })._id;
    if (nested instanceof Types.ObjectId) {
      return nested.toHexString();
    }
  }
  throw new Error('Duty reference is not a valid ObjectId');
}

function toView(doc: DutyDocument): DutyView {
  return {
    id: doc._id.toString(),
    routeId: refToString(doc.routeId),
    vehicleId: refToString(doc.vehicleId),
    driverId: refToString(doc.driverId),
    startAt: doc.startAt,
    endAt: doc.endAt,
    isActive: doc.isActive,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number })?.code === 11000;
}

@Injectable()
export class MongooseDutiesRepository extends DutiesRepository {
  constructor(
    @Inject(DUTY_MODEL) private readonly model: Model<Duty>,
    @Inject(DUTY_LOCK_MODEL) private readonly lockModel: DutyLockModel,
  ) {
    super();
  }

  private async acquireVehicleLock(vehicleId: string, token: string): Promise<void> {
    const deadline = Date.now() + LOCK_WAIT_MS;
    while (Date.now() < deadline) {
      try {
        const lock = await this.lockModel
          .findOneAndUpdate(
            {
              _id: vehicleId,
              $or: [
                { token: { $exists: false } },
                { token },
                { lockedUntil: { $lte: new Date() } },
              ],
            },
            { $set: { token, lockedUntil: new Date(Date.now() + LOCK_TIMEOUT_MS) } },
            { upsert: true, new: true },
          )
          .exec();
        if (lock?.token === token) {
          return;
        }
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error(`Could not acquire duty lock for vehicle ${vehicleId}`);
  }

  private async withVehicleLock<T>(vehicleId: string, work: () => Promise<T>): Promise<T> {
    const token = randomUUID();
    await this.acquireVehicleLock(vehicleId, token);
    try {
      return await work();
    } finally {
      await this.lockModel.deleteOne({ _id: vehicleId, token }).exec();
    }
  }

  private async hasOverlap(
    vehicleId: string,
    startAt: Date,
    endAt: Date,
    excludeId?: string,
  ): Promise<boolean> {
    const existing = await this.model
      .exists({
        vehicleId: new Types.ObjectId(vehicleId),
        isActive: true,
        startAt: { $lt: endAt },
        endAt: { $gt: startAt },
        ...(excludeId ? { _id: { $ne: new Types.ObjectId(excludeId) } } : {}),
      })
      .exec();
    return existing !== null;
  }

  async create(data: CreateDutyDto): Promise<DutyView> {
    return this.withVehicleLock(data.vehicleId, async () => {
      if (await this.hasOverlap(data.vehicleId, data.startAt, data.endAt)) {
        throw new DutyOverlapError();
      }
      const doc = await this.model.create({ ...data, isActive: true });
      return toView(doc as DutyDocument);
    });
  }

  async findAll(): Promise<DutyView[]> {
    const docs = await this.model.find({ isActive: true }).exec();
    return docs.map((doc) => toView(doc as DutyDocument));
  }

  async findById(id: string): Promise<DutyView | null> {
    const doc = await this.model
      .findOne({ _id: new Types.ObjectId(id), isActive: true })
      .exec();
    return doc ? toView(doc as DutyDocument) : null;
  }

  async update(id: string, data: UpdateDutyDto): Promise<DutyView | null> {
    const current = await this.model
      .findOne({ _id: new Types.ObjectId(id), isActive: true })
      .exec();
    if (!current) {
      return null;
    }

    const vehicleId = data.vehicleId ?? refToString(current.vehicleId);
    const startAt = data.startAt ?? current.startAt;
    const endAt = data.endAt ?? current.endAt;

    return this.withVehicleLock(vehicleId, async () => {
      if (await this.hasOverlap(vehicleId, startAt, endAt, id)) {
        throw new DutyOverlapError();
      }
      const doc = await this.model
        .findOneAndUpdate(
          { _id: new Types.ObjectId(id), isActive: true },
          { $set: data },
          { new: true },
        )
        .exec();
      return doc ? toView(doc as DutyDocument) : null;
    });
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await this.model
      .updateOne(
        { _id: new Types.ObjectId(id), isActive: true },
        { $set: { isActive: false } },
      )
      .exec();
    return result.modifiedCount > 0;
  }
}
