import { Inject, Injectable } from '@nestjs/common';
import { Types, type HydratedDocument, type Model } from 'mongoose';
import type { CreateDriverDto, DriverView, UpdateDriverDto } from './dto/driver.dto';
import { DRIVER_MODEL } from './driver.model';
import { Driver } from './driver.schema';
import { DriversRepository } from './drivers.repository';

type DriverDocument = HydratedDocument<Driver>;

function toView(doc: DriverDocument): DriverView {
  return {
    id: doc._id.toString(),
    firstName: doc.firstName,
    lastName: doc.lastName,
    birthdate: doc.birthdate,
    dni: doc.dni,
    email: doc.email,
    phoneNumber: doc.phoneNumber,
    avatar: doc.avatar ?? undefined,
    isActive: doc.isActive,
  };
}

@Injectable()
export class MongooseDriversRepository extends DriversRepository {
  constructor(@Inject(DRIVER_MODEL) private readonly model: Model<Driver>) {
    super();
  }

  async create(data: CreateDriverDto): Promise<DriverView> {
    const doc = await this.model.create({ ...data, isActive: true });
    return toView(doc as DriverDocument);
  }

  async findAll(): Promise<DriverView[]> {
    const docs = await this.model.find({ isActive: true }).exec();
    return docs.map((doc) => toView(doc as DriverDocument));
  }

  async findById(id: string): Promise<DriverView | null> {
    const doc = await this.model
      .findOne({ _id: new Types.ObjectId(id), isActive: true })
      .exec();
    return doc ? toView(doc as DriverDocument) : null;
  }

  async update(id: string, data: UpdateDriverDto): Promise<DriverView | null> {
    const doc = await this.model
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), isActive: true },
        { $set: data },
        { new: true },
      )
      .exec();
    return doc ? toView(doc as DriverDocument) : null;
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
