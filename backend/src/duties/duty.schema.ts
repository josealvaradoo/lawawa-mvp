import { type Ref, prop } from '@typegoose/typegoose';
import { Driver } from '../drivers/driver.schema';
import { Route } from '../routes/route.schema';
import { Vehicle } from '../vehicles/vehicle.schema';

export class Duty {
  @prop({ ref: () => Route })
  routeId!: Ref<Route>;

  @prop({ ref: () => Vehicle })
  vehicleId!: Ref<Vehicle>;

  @prop({ ref: () => Driver })
  driverId!: Ref<Driver>;

  @prop()
  startAt!: Date;

  @prop()
  endAt!: Date;

  @prop()
  isActive!: boolean;
}
