import { Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { Duty } from './duty.schema';

export const DUTY_MODEL = getModelToken(Duty.name);

@Module({
  providers: [
    {
      provide: DUTY_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Duty, { existingConnection: connection }),
    },
  ],
  exports: [DUTY_MODEL],
})
export class DutiesModule {}
