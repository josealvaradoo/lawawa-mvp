import { Inject, Injectable } from '@nestjs/common';
import { Types, type HydratedDocument, type Model } from 'mongoose';
import { ResourceLocks } from '../common/concurrency/resource-locks';
import { existsOverlapping } from '../common/intervals/overlap';
import type { CreateDutyDto, DutyView, UpdateDutyDto } from './dto/duty.dto';
import { DUTY_MODEL } from './duty.model';
import { Duty } from './duty.schema';
import { DutyOverlapError, DutiesRepository, type DutyOverlapResource } from './duties.repository';

type DutyDocument = HydratedDocument<Duty>;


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
    routeName: '',
    vehicleName: '',
    driverName: '',
    startAt: doc.startAt,
    endAt: doc.endAt,
    isActive: doc.isActive,
  };
}

@Injectable()
export class MongooseDutiesRepository extends DutiesRepository {
  constructor(
    @Inject(DUTY_MODEL) private readonly model: Model<Duty>,
    private readonly locks: ResourceLocks,
  ) {
    super();
  }

  private async withDutyLocks<T>(
    vehicleId: string,
    driverId: string,
    startAt: Date,
    endAt: Date,
    excludeId: string | undefined,
    work: () => Promise<T>,
  ): Promise<T> {
    const resources: Array<[DutyOverlapResource, keyof Duty, string]> = [
      ['vehicle', 'vehicleId', vehicleId],
      ['driver', 'driverId', driverId],
    ];

    return this.locks.withLocks(
      resources.map(([resource, , id]) => `${resource}:${id}`),
      async () => {
        for (const [resource, field, id] of resources) {
          const overlaps = await existsOverlapping(
            this.model,
            field,
            id,
            { startAt, endAt },
            excludeId,
          );
          if (overlaps) {
            throw new DutyOverlapError(resource);
          }
        }
        return work();
      },
    );
  }

  async create(data: CreateDutyDto): Promise<DutyView> {
    return this.withDutyLocks(
      data.vehicleId,
      data.driverId,
      data.startAt,
      data.endAt,
      undefined,
      async () => {
        const doc = await this.model.create({ ...data, isActive: true });
        return toView(doc as DutyDocument);
      },
    );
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
    const driverId = data.driverId ?? refToString(current.driverId);
    const startAt = data.startAt ?? current.startAt;
    const endAt = data.endAt ?? current.endAt;

    return this.withDutyLocks(vehicleId, driverId, startAt, endAt, id, async () => {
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
