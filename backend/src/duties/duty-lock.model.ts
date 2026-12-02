import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

export interface DutyLock {
  _id: string;
  token: string;
  lockedUntil: Date;
}

export const DUTY_LOCK_MODEL = getModelToken('DutyLock');
export type DutyLockModel = Model<DutyLock>;
