import { prop } from '@typegoose/typegoose';

export class Vehicle {
  @prop()
  name!: string;

  @prop()
  brand!: string;

  @prop()
  model!: string;

  @prop()
  plate!: string;

  @prop()
  maxPassengers!: number;

  @prop()
  color!: string;

  @prop()
  isActive!: boolean;
}
