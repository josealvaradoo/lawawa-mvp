import { Types, type Model } from 'mongoose';
import { ResourceLocks } from '../common/concurrency/resource-locks';
import { DutyOverlapError } from './duties.repository';
import { Duty } from './duty.schema';
import { MongooseDutiesRepository } from './mongoose-duties.repository';

const id = '507f1f77bcf86cd799439014';
const vehicleId = '507f1f77bcf86cd799439012';
const driverId = '507f1f77bcf86cd799439011';
const doc = {
  _id: id,
  routeId: '507f1f77bcf86cd799439013',
  vehicleId,
  driverId,
  startAt: new Date('2026-01-01T08:00:00.000Z'),
  endAt: new Date('2026-01-01T10:00:00.000Z'),
  isActive: true,
};
const input = {
  routeId: doc.routeId,
  vehicleId,
  driverId,
  startAt: doc.startAt,
  endAt: doc.endAt,
};

describe('MongooseDutiesRepository', () => {
  const existsExec = jest.fn();
  const findExec = jest.fn();
  const updateExec = jest.fn();
  const updateOneExec = jest.fn();
  const model = {
    create: jest.fn(),
    exists: jest.fn(() => ({ exec: existsExec })),
    find: jest.fn(() => ({ exec: findExec })),
    findOne: jest.fn(() => ({ exec: findExec })),
    findOneAndUpdate: jest.fn(() => ({ exec: updateExec })),
    updateOne: jest.fn(() => ({ exec: updateOneExec })),
  };
  const locks = {
    withLocks: jest.fn(async (_keys: string[], work: () => Promise<unknown>) => work()),
  };
  const repository = new MongooseDutiesRepository(
    model as unknown as Model<Duty>,
    locks as unknown as ResourceLocks,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    findExec.mockResolvedValue(doc);
    existsExec.mockResolvedValue(null);
    model.exists.mockImplementation(() => ({ exec: existsExec }));
    updateExec.mockResolvedValue(doc);
    model.create.mockResolvedValue(doc);
  });

  it('locks both resources and checks vehicle and driver overlap on create', async () => {
    await expect(repository.create(input)).resolves.toMatchObject({ id });
    expect(model.create).toHaveBeenCalledWith(expect.objectContaining({ isActive: true }));
    expect(locks.withLocks).toHaveBeenCalledWith(
      [`vehicle:${vehicleId}`, `driver:${driverId}`],
      expect.any(Function),
    );
    expect(model.exists).toHaveBeenCalledTimes(2);
    expect((model.exists.mock.calls[0][0] as { vehicleId: Types.ObjectId }).vehicleId).toBeDefined();
    expect((model.exists.mock.calls[1][0] as { driverId: Types.ObjectId }).driverId).toBeDefined();
  });

  it('rejects a vehicle overlap', async () => {
    existsExec.mockResolvedValue({ _id: 'other' });
    await expect(repository.create(input)).rejects.toMatchObject({ resource: 'vehicle' });
    expect(model.create).not.toHaveBeenCalled();
  });

  it('rejects a driver overlap even when the vehicle is free', async () => {
    model.exists.mockImplementation((query: { vehicleId?: unknown }) => ({
      exec: jest.fn().mockResolvedValue(query.vehicleId ? null : { _id: 'other' }),
    }));
    await expect(repository.create(input)).rejects.toBeInstanceOf(DutyOverlapError);
    await expect(repository.create(input)).rejects.toMatchObject({ resource: 'driver' });
    expect(model.create).not.toHaveBeenCalled();
  });

  it('excludes the edited duty from both overlap checks', async () => {
    await expect(repository.update(id, { driverId })).resolves.toMatchObject({ id });
    for (const call of model.exists.mock.calls) {
      const query = call[0] as { _id: { $ne: Types.ObjectId } };
      expect(query._id.$ne.toString()).toBe(id);
    }
  });

  it('soft-deletes by setting isActive to false without removing the document', async () => {
    updateOneExec.mockResolvedValue({ modifiedCount: 1 });
    await expect(repository.softDelete(id)).resolves.toBe(true);
    expect(model.updateOne).toHaveBeenCalledWith(
      { _id: expect.anything(), isActive: true },
      { $set: { isActive: false } },
    );

    updateOneExec.mockResolvedValue({ modifiedCount: 0 });
    await expect(repository.softDelete(id)).resolves.toBe(false);
  });
});
