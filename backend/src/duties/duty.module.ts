import { Module } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { ResourceLockModule } from '../common/concurrency/resource-lock.module';
import { DriversModule } from '../drivers/driver.module';
import { RoutesModule } from '../routes/route.module';
import { VehiclesModule } from '../vehicles/vehicle.module';
import { DUTY_MODEL } from './duty.model';
import { Duty } from './duty.schema';
import { DutiesController } from './duties.controller';
import { DutiesRepository } from './duties.repository';
import { DutiesService } from './duties.service';
import { MongooseDutiesRepository } from './mongoose-duties.repository';

@Module({
  imports: [ResourceLockModule, DriversModule, VehiclesModule, RoutesModule],
  controllers: [DutiesController],
  providers: [
    {
      provide: DUTY_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Duty, { existingConnection: connection }),
    },
    { provide: DutiesRepository, useClass: MongooseDutiesRepository },
    DutiesService,
  ],
  exports: [DutiesService, DUTY_MODEL],
})
export class DutiesModule {}
