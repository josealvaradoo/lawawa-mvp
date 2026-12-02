import { getModelToken } from '@nestjs/mongoose';
import { Duty } from './duty.schema';

export const DUTY_MODEL = getModelToken(Duty.name);
