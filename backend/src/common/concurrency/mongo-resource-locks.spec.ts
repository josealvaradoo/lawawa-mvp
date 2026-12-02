import type { ResourceLockModel } from './resource-lock.model';
import { MongoResourceLocks } from './mongo-resource-locks';

describe('MongoResourceLocks', () => {
  it('acquires in sorted order and releases in reverse even when work fails', async () => {
    const acquired: string[] = [];
    const released: string[] = [];
    const lockModel = {
      findOneAndUpdate: jest.fn((filter: { _id: string }, update: { $set: { token: string } }) => {
        acquired.push(filter._id);
        return { exec: jest.fn().mockResolvedValue({ token: update.$set.token }) };
      }),
      deleteOne: jest.fn((filter: { _id: string }) => {
        released.push(filter._id);
        return { exec: jest.fn().mockResolvedValue({}) };
      }),
    };
    const locks = new MongoResourceLocks(lockModel as unknown as ResourceLockModel);
    const work = jest.fn().mockRejectedValue(new Error('boom'));

    await expect(locks.withLocks(['vehicle:1', 'driver:2'], work)).rejects.toThrow('boom');
    expect(acquired).toEqual(['driver:2', 'vehicle:1']);
    expect(released).toEqual(['vehicle:1', 'driver:2']);
    expect(work).toHaveBeenCalledTimes(1);
  });

  it('releases an already held lock when a later acquisition fails', async () => {
    const released: string[] = [];
    const lockModel = {
      findOneAndUpdate: jest.fn((filter: { _id: string }, update: { $set: { token: string } }) => ({
        exec:
          filter._id === 'vehicle:1'
            ? jest.fn().mockRejectedValue(new Error('db down'))
            : jest.fn().mockResolvedValue({ token: update.$set.token }),
      })),
      deleteOne: jest.fn((filter: { _id: string }) => {
        released.push(filter._id);
        return { exec: jest.fn().mockResolvedValue({}) };
      }),
    };
    const locks = new MongoResourceLocks(lockModel as unknown as ResourceLockModel);
    const work = jest.fn();

    await expect(locks.withLocks(['vehicle:1', 'driver:2'], work)).rejects.toThrow('db down');
    expect(released).toEqual(['driver:2']);
    expect(work).not.toHaveBeenCalled();
  });
});
