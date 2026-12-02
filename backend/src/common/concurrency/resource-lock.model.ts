import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

export interface ResourceLock {
  _id: string;
  token: string;
  lockedUntil: Date;
}

export const RESOURCE_LOCK_MODEL = getModelToken('ResourceLock');
export type ResourceLockModel = Model<ResourceLock>;
