import type { Model } from 'mongoose';
import type { Driver } from './driver.schema';
import { MongooseDriversRepository } from './mongoose-drivers.repository';

const id = '507f1f77bcf86cd799439011';
const doc = {
  _id: id,
  firstName: 'Ana',
  lastName: 'Perez',
  birthdate: new Date('1990-01-01T00:00:00.000Z'),
  dni: '12345678',
  email: 'ana@example.com',
  phoneNumber: '+5491112345678',
  isActive: true,
};

describe('MongooseDriversRepository', () => {
  const exec = jest.fn();
  const model = {
    create: jest.fn(),
    find: jest.fn(() => ({ exec })),
    findOne: jest.fn(() => ({ exec })),
    findOneAndUpdate: jest.fn(() => ({ exec })),
    updateOne: jest.fn(() => ({ exec })),
  };
  const repository = new MongooseDriversRepository(model as unknown as Model<Driver>);

  beforeEach(() => jest.clearAllMocks());

  it('creates drivers as active', async () => {
    model.create.mockResolvedValue(doc);
    await expect(repository.create({ firstName: 'Ana' } as never)).resolves.toMatchObject({ id });
    expect(model.create).toHaveBeenCalledWith(expect.objectContaining({ isActive: true }));
  });

  it('reads only active drivers', async () => {
    exec.mockResolvedValue([doc]);
    await expect(repository.findAll()).resolves.toHaveLength(1);
    expect(model.find).toHaveBeenCalledWith({ isActive: true });

    exec.mockResolvedValue(null);
    await expect(repository.findById(id)).resolves.toBeNull();
    expect(model.findOne).toHaveBeenCalledWith({ _id: expect.anything(), isActive: true });
  });

  it('edits only active drivers', async () => {
    exec.mockResolvedValue(doc);
    await expect(repository.update(id, { firstName: 'Anna' })).resolves.toMatchObject({ id });
    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: expect.anything(), isActive: true },
      { $set: { firstName: 'Anna' } },
      { new: true },
    );
  });

  it('soft-deletes by setting isActive to false without removing the document', async () => {
    exec.mockResolvedValue({ modifiedCount: 1 });
    await expect(repository.softDelete(id)).resolves.toBe(true);
    expect(model.updateOne).toHaveBeenCalledWith(
      { _id: expect.anything(), isActive: true },
      { $set: { isActive: false } },
    );

    exec.mockResolvedValue({ modifiedCount: 0 });
    await expect(repository.softDelete(id)).resolves.toBe(false);
  });
});
