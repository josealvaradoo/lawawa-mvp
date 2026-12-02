import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DriversModule } from './drivers/driver.module';
import { VehiclesModule } from './vehicles/vehicle.module';
import { RoutesModule } from './routes/route.module';
import { DutiesModule } from './duties/duty.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: () => ({
        uri: process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017/lawawa',
        serverSelectionTimeoutMS: 5000,
      }),
    }),
    DriversModule,
    VehiclesModule,
    RoutesModule,
    DutiesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
