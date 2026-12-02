import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { RESOURCE_LOCK_MODEL, type ResourceLockModel } from './resource-lock.model';
import { ResourceLocks } from './resource-locks';

const LOCK_TIMEOUT_MS = 5_000;
const LOCK_WAIT_MS = 2_000;
const RETRY_DELAY_MS = 10;

function isDuplicateKeyError(error: unknown): boolean {
  return (error as { code?: number })?.code === 11000;
}

@Injectable()
export class MongoResourceLocks extends ResourceLocks {
  constructor(@Inject(RESOURCE_LOCK_MODEL) private readonly model: ResourceLockModel) {
    super();
  }

  private async acquire(key: string, token: string): Promise<void> {
    const deadline = Date.now() + LOCK_WAIT_MS;
    while (Date.now() < deadline) {
      try {
        const lock = await this.model
          .findOneAndUpdate(
            {
              _id: key,
              $or: [
                { token: { $exists: false } },
                { token },
                { lockedUntil: { $lte: new Date() } },
              ],
            },
            { $set: { token, lockedUntil: new Date(Date.now() + LOCK_TIMEOUT_MS) } },
            { upsert: true, new: true },
          )
          .exec();
        if (lock?.token === token) {
          return;
        }
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
    throw new Error(`Could not acquire lock for resource ${key}`);
  }

  async withLocks<T>(keys: string[], work: () => Promise<T>): Promise<T> {
    const orderedKeys = [...new Set(keys)].sort();
    const held = new Map<string, string>();

    try {
      for (const key of orderedKeys) {
        const token = randomUUID();
        await this.acquire(key, token);
        held.set(key, token);
      }
      return await work();
    } finally {
      for (const key of [...held.keys()].reverse()) {
        try {
          await this.model.deleteOne({ _id: key, token: held.get(key)! }).exec();
        } catch {
          // The lock expires on its own; never let release errors mask the result.
        }
      }
    }
  }
}
