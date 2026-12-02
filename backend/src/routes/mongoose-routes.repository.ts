import { Inject, Injectable } from '@nestjs/common';
import { Types, type HydratedDocument, type Model } from 'mongoose';
import type { CreateRouteDto, RouteView, UpdateRouteDto } from './dto/route.dto';
import { ROUTE_MODEL } from './route.model';
import { Route } from './route.schema';
import { RoutesRepository } from './routes.repository';

type RouteDocument = HydratedDocument<Route>;

function toView(doc: RouteDocument): RouteView {
  return {
    id: doc._id.toString(),
    name: doc.name,
    points: doc.points.map((point) => ({ x: point.x, y: point.y })),
    isActive: doc.isActive,
  };
}

@Injectable()
export class MongooseRoutesRepository extends RoutesRepository {
  constructor(@Inject(ROUTE_MODEL) private readonly model: Model<Route>) {
    super();
  }

  async create(data: CreateRouteDto): Promise<RouteView> {
    const doc = await this.model.create({ ...data, isActive: true });
    return toView(doc as RouteDocument);
  }

  async findAll(): Promise<RouteView[]> {
    const docs = await this.model.find({ isActive: true }).exec();
    return docs.map((doc) => toView(doc as RouteDocument));
  }

  async findById(id: string): Promise<RouteView | null> {
    const doc = await this.model
      .findOne({ _id: new Types.ObjectId(id), isActive: true })
      .exec();
    return doc ? toView(doc as RouteDocument) : null;
  }

  async update(id: string, data: UpdateRouteDto): Promise<RouteView | null> {
    const doc = await this.model
      .findOneAndUpdate(
        { _id: new Types.ObjectId(id), isActive: true },
        { $set: data },
        { new: true },
      )
      .exec();
    return doc ? toView(doc as RouteDocument) : null;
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
