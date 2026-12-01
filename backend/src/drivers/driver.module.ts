import { Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { Driver } from './driver.schema';

export const DRIVER_MODEL = getModelToken(Driver.name);

@Module({
  providers: [
    {
      provide: DRIVER_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Driver, { existingConnection: connection }),
    },
  ],
  exports: [DRIVER_MODEL],
})
export class DriversModule {}
