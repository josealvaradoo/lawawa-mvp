import { Module } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { VEHICLE_MODEL } from './vehicle.model';
import { Vehicle } from './vehicle.schema';
import { VehiclesController } from './vehicles.controller';
import { VehiclesRepository } from './vehicles.repository';
import { VehiclesService } from './vehicles.service';
import { MongooseVehiclesRepository } from './mongoose-vehicles.repository';

@Module({
  controllers: [VehiclesController],
  providers: [
    {
      provide: VEHICLE_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Vehicle, { existingConnection: connection }),
    },
    { provide: VehiclesRepository, useClass: MongooseVehiclesRepository },
    VehiclesService,
  ],
  exports: [VehiclesService, VehiclesRepository, VEHICLE_MODEL],
})
export class VehiclesModule {}
