import { Inject, Injectable } from '@nestjs/common';
import { Types, type HydratedDocument, type Model } from 'mongoose';
import type { CreateVehicleDto, UpdateVehicleDto, VehicleView } from './dto/vehicle.dto';
import { VEHICLE_MODEL } from './vehicle.model';
import { Vehicle } from './vehicle.schema';
import { VehiclesRepository } from './vehicles.repository';

type VehicleDocument = HydratedDocument<Vehicle>;

function toView(doc: VehicleDocument): VehicleView {
  return {
    id: doc._id.toString(),
    name: doc.name,
    brand: doc.brand,
    model: doc.model,
    plate: doc.plate,
    maxPassengers: doc.maxPassengers,
    color: doc.color,
    isActive: doc.isActive,
  };
}

@Injectable()
export class MongooseVehiclesRepository extends VehiclesRepository {
  constructor(@Inject(VEHICLE_MODEL) private readonly model: Model<Vehicle>) {
    super();
  }

  async create(data: CreateVehicleDto): Promise<VehicleView> {
    const doc = await this.model.create({ ...data, isActive: true });
    return toView(doc as VehicleDocument);
  }

  async findAll(): Promise<VehicleView[]> {
    const docs = await this.model.find({ isActive: true }).exec();
    return docs.map((doc) => toView(doc as VehicleDocument));
  }

  async findById(id: string): Promise<VehicleView | null> {
    const doc = await this.model
      .findOne({ _id: new Types.ObjectId(id), isActive: true })
      .exec();
    return doc ? toView(doc as VehicleDocument) : null;
  }

  async update(id: string, data: UpdateVehicleDto): Promise<VehicleView | null> {
    const doc = await this.model
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), isActive: true },
        { $set: data },
        { new: true },
      )
      .exec();
    return doc ? toView(doc as VehicleDocument) : null;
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
