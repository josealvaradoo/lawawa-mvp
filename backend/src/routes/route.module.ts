import { Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { Route } from './route.schema';

export const ROUTE_MODEL = getModelToken(Route.name);

@Module({
  providers: [
    {
      provide: ROUTE_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Route, { existingConnection: connection }),
    },
  ],
  exports: [ROUTE_MODEL],
})
export class RoutesModule {}
