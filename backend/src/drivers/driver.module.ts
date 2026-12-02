import { Module } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { DRIVER_MODEL } from './driver.model';
import { Driver } from './driver.schema';
import { DriversController } from './drivers.controller';
import { DriversRepository } from './drivers.repository';
import { DriversService } from './drivers.service';
import { MongooseDriversRepository } from './mongoose-drivers.repository';

@Module({
  controllers: [DriversController],
  providers: [
    {
      provide: DRIVER_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Driver, { existingConnection: connection }),
    },
    { provide: DriversRepository, useClass: MongooseDriversRepository },
    DriversService,
  ],
  exports: [DriversService, DriversRepository, DRIVER_MODEL],
})
export class DriversModule {}
