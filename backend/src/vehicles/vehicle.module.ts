import { Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { Vehicle } from './vehicle.schema';

export const VEHICLE_MODEL = getModelToken(Vehicle.name);

@Module({
  providers: [
    {
      provide: VEHICLE_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Vehicle, { existingConnection: connection }),
    },
  ],
  exports: [VEHICLE_MODEL],
})
export class VehiclesModule {}
