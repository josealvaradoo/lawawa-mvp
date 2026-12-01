import { prop } from '@typegoose/typegoose';

export class RoutePoint {
  @prop()
  x!: number;

  @prop()
  y!: number;
}

export class Route {
  @prop()
  name!: string;

  @prop({ type: () => [RoutePoint], _id: false })
  points!: RoutePoint[];

  @prop()
  isActive!: boolean;
}
