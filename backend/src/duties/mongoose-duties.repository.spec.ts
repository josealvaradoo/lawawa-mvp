import type { Model } from 'mongoose';
import { DutyOverlapError } from './duties.repository';
import { MongooseDutiesRepository } from './mongoose-duties.repository';
import type { Duty } from './duty.schema';

const id = '507f1f77bcf86cd799439014';
const doc = {
  _id: id,
  routeId: '507f1f77bcf86cd799439013',
  vehicleId: '507f1f77bcf86cd799439012',
  driverId: '507f1f77bcf86cd799439011',
  startAt: new Date('2026-01-01T08:00:00.000Z'),
  endAt: new Date('2026-01-01T10:00:00.000Z'),
  isActive: true,
};
const input = {
  routeId: doc.routeId,
  vehicleId: doc.vehicleId,
  driverId: doc.driverId,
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
  const lockModel = {
    findOneAndUpdate: jest.fn((_filter: unknown, update: { $set: { token: string } }) => ({
      exec: jest.fn().mockResolvedValue({ token: update.$set.token }),
    })),
    deleteOne: jest.fn(() => ({ exec: jest.fn().mockResolvedValue({}) })),
  };
  const repository = new MongooseDutiesRepository(
    model as unknown as Model<Duty>,
    lockModel as never,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    findExec.mockResolvedValue(doc);
    existsExec.mockResolvedValue(null);
    updateExec.mockResolvedValue(doc);
  });

  it('creates active duties under a released vehicle lock', async () => {
    model.create.mockResolvedValue(doc);
    await expect(repository.create(input)).resolves.toMatchObject({ id });
    expect(model.create).toHaveBeenCalledWith(expect.objectContaining({ isActive: true }));
    expect(model.exists).toHaveBeenCalledWith(expect.objectContaining({ vehicleId: expect.anything() }));
    expect(lockModel.deleteOne).toHaveBeenCalledTimes(1);
  });

  it('rejects overlapping windows and still releases the lock', async () => {
    existsExec.mockResolvedValue({ _id: 'another' });
    await expect(repository.create(input)).rejects.toBeInstanceOf(DutyOverlapError);
    expect(model.create).not.toHaveBeenCalled();
    expect(lockModel.deleteOne).toHaveBeenCalledTimes(1);
  });

  it('excludes the edited duty from its own overlap check', async () => {
    await expect(repository.update(id, { driverId: doc.driverId })).resolves.toMatchObject({ id });
    const query = model.exists.mock.calls[0][0] as { _id: { $ne: unknown } };
    expect(query._id.$ne).toBeDefined();
    expect(lockModel.deleteOne).toHaveBeenCalledTimes(1);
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

  it('retries while another request holds the lock', async () => {
    model.create.mockResolvedValue(doc);
    lockModel.findOneAndUpdate
      .mockImplementationOnce(() => ({ exec: jest.fn().mockRejectedValue({ code: 11000 }) }))
      .mockImplementationOnce(() => ({ exec: jest.fn().mockResolvedValue({ token: 'other' }) }));

    await expect(repository.create(input)).resolves.toMatchObject({ id });
    expect(lockModel.findOneAndUpdate).toHaveBeenCalledTimes(3);
    expect(lockModel.deleteOne).toHaveBeenCalledTimes(1);
  });
});
