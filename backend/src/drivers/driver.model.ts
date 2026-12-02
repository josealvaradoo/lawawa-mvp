import { getModelToken } from '@nestjs/mongoose';
import { Driver } from './driver.schema';

export const DRIVER_MODEL = getModelToken(Driver.name);
