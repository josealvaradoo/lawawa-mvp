import { prop } from '@typegoose/typegoose';

export class Driver {
  @prop()
  firstName!: string;

  @prop()
  lastName!: string;

  @prop()
  birthdate!: Date;

  @prop()
  dni!: string;

  @prop()
  email!: string;

  @prop()
  phoneNumber!: string;

  @prop()
  avatar!: string;

  @prop()
  isActive!: boolean;
}
