import { Types, type Model } from 'mongoose';
import type { CreateDutyDto } from './dto/duty.dto';
import { DutyOverlapError, DutiesRepository } from './duties.repository';
import type { DutyLockModel } from './duty-lock.model';
import type { Duty } from './duty.schema';
import { MongooseDutiesRepository } from './mongoose-duties.repository';

interface StoredDuty {
  _id: string;
  vehicleId: string;
  startAt: Date;
  endAt: Date;
  isActive: boolean;
}

interface StoredLock {
  _id: string;
  token: string;
  lockedUntil: Date;
}

function createFakes(): {
  repository: DutiesRepository;
  duties: StoredDuty[];
  locks: Map<string, StoredLock>;
} {
  const duties: StoredDuty[] = [];
  const locks = new Map<string, StoredLock>();

  const lockModel = {
    findOneAndUpdate: jest.fn((filter: { _id: string; $or: Array<{ token?: string }> }, update: { $set: StoredLock }) => ({
      exec: async () => {
        // Yield so concurrent requests interleave the way they do against MongoDB.
        await new Promise((resolve) => setTimeout(resolve, 0));
        const current = locks.get(filter._id);
        const ownToken = filter.$or[1]?.token;
        const canAcquire =
          !current || current.token === ownToken || current.lockedUntil <= new Date();
        if (!canAcquire) {
          throw { code: 11000 };
        }
        const next = { _id: filter._id, ...update.$set };
        locks.set(filter._id, next);
        return { ...next };
      },
    })),
    deleteOne: jest.fn((filter: { _id: string; token: string }) => ({
      exec: async () => {
        const current = locks.get(filter._id);
        if (current?.token === filter.token) {
          locks.delete(filter._id);
        }
        return {};
      },
    })),
  };

  const model = {
    create: jest.fn(async (data: Omit<StoredDuty, '_id'>) => {
      const doc: StoredDuty = { _id: new Types.ObjectId().toHexString(), ...data };
      duties.push(doc);
      return doc;
    }),
    exists: jest.fn((query: {
      vehicleId: Types.ObjectId;
      isActive: boolean;
      startAt: { $lt: Date };
      endAt: { $gt: Date };
      _id?: { $ne: Types.ObjectId };
    }) => ({
      exec: async () => {
        const found = duties.find(
          (duty) =>
            duty.isActive === query.isActive &&
            duty.vehicleId === query.vehicleId.toString() &&
            duty.startAt < query.startAt.$lt &&
            duty.endAt > query.endAt.$gt &&
            (!query._id || duty._id !== query._id.$ne.toString()),
        );
        return found ? { _id: found._id } : null;
      },
    })),
  };

  return {
    repository: new MongooseDutiesRepository(
      model as unknown as Model<Duty>,
      lockModel as unknown as DutyLockModel,
    ),
    duties,
    locks,
  };
}

const base: CreateDutyDto = {
  routeId: '507f1f77bcf86cd799439013',
  vehicleId: '507f1f77bcf86cd799439012',
  driverId: '507f1f77bcf86cd799439011',
  startAt: new Date('2026-02-01T08:00:00.000Z'),
  endAt: new Date('2026-02-01T10:00:00.000Z'),
};

function duty(start: string, end: string): CreateDutyDto {
  return { ...base, startAt: new Date(start), endAt: new Date(end) };
}

type Attempt = { ok: true } | { ok: false; error: unknown };
async function attempt(repository: DutiesRepository, data: CreateDutyDto): Promise<Attempt> {
  try {
    await repository.create(data);
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}

describe('DutiesRepository concurrency', () => {
  it('10 requests for the same vehicle and window create exactly one duty', async () => {
    const { repository, duties, locks } = createFakes();
    const results = await Promise.all(
      Array.from({ length: 10 }, () => attempt(repository, base)),
    );

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(
      results.filter((r) => !r.ok && r.error instanceof DutyOverlapError),
    ).toHaveLength(9);
    expect(duties).toHaveLength(1);
    expect(locks.size).toBe(0);
  });

  it('10 requests across three overlapping windows create exactly one duty', async () => {
    const { repository, duties, locks } = createFakes();
    const windows = [
      duty('2026-02-01T08:00:00.000Z', '2026-02-01T10:00:00.000Z'),
      duty('2026-02-01T09:00:00.000Z', '2026-02-01T11:00:00.000Z'),
      duty('2026-02-01T09:30:00.000Z', '2026-02-01T10:30:00.000Z'),
    ];
    const results = await Promise.all(
      Array.from({ length: 10 }, (_, index) => attempt(repository, windows[index % 3])),
    );

    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(
      results.filter((r) => !r.ok && r.error instanceof DutyOverlapError),
    ).toHaveLength(9);
    expect(duties).toHaveLength(1);
    expect(locks.size).toBe(0);
  });

  it('2 requests for non-overlapping windows on one vehicle both succeed', async () => {
    const { repository, duties, locks } = createFakes();
    const results = await Promise.all([
      attempt(repository, duty('2026-02-01T08:00:00.000Z', '2026-02-01T10:00:00.000Z')),
      attempt(repository, duty('2026-02-01T10:00:00.000Z', '2026-02-01T12:00:00.000Z')),
    ]);

    expect(results.filter((r) => r.ok)).toHaveLength(2);
    expect(duties).toHaveLength(2);
    expect(locks.size).toBe(0);
  });
});
