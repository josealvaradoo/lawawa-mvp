import { getModelToken } from '@nestjs/mongoose';
import { Vehicle } from './vehicle.schema';

export const VEHICLE_MODEL = getModelToken(Vehicle.name);
