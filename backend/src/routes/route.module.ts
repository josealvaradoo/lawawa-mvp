import { Module } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { getModelForClass } from '@typegoose/typegoose';
import type { Connection } from 'mongoose';
import { ROUTE_MODEL } from './route.model';
import { Route } from './route.schema';
import { RoutesController } from './routes.controller';
import { RoutesRepository } from './routes.repository';
import { RoutesService } from './routes.service';
import { MongooseRoutesRepository } from './mongoose-routes.repository';

@Module({
  controllers: [RoutesController],
  providers: [
    {
      provide: ROUTE_MODEL,
      inject: [getConnectionToken()],
      useFactory: (connection: Connection) =>
        getModelForClass(Route, { existingConnection: connection }),
    },
    { provide: RoutesRepository, useClass: MongooseRoutesRepository },
    RoutesService,
  ],
  exports: [RoutesService, RoutesRepository, ROUTE_MODEL],
})
export class RoutesModule {}
