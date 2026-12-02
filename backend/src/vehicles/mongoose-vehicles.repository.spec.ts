import type { Model } from 'mongoose';
import type { Vehicle } from './vehicle.schema';
import { MongooseVehiclesRepository } from './mongoose-vehicles.repository';

const id = '507f1f77bcf86cd799439012';
const doc = {
  _id: id,
  name: 'Linea 1',
  brand: 'Mercedes',
  model: 'Conecto',
  plate: 'AB123CD',
  maxPassengers: 42,
  color: 'blue',
  isActive: true,
};

describe('MongooseVehiclesRepository', () => {
  const exec = jest.fn();
  const model = {
    create: jest.fn(),
    find: jest.fn(() => ({ exec })),
    findOne: jest.fn(() => ({ exec })),
    findOneAndUpdate: jest.fn(() => ({ exec })),
    updateOne: jest.fn(() => ({ exec })),
  };
  const repository = new MongooseVehiclesRepository(model as unknown as Model<Vehicle>);

  beforeEach(() => jest.clearAllMocks());

  it('creates vehicles as active', async () => {
    model.create.mockResolvedValue(doc);
    await expect(repository.create({ name: 'Linea 1' } as never)).resolves.toMatchObject({ id });
    expect(model.create).toHaveBeenCalledWith(expect.objectContaining({ isActive: true }));
  });

  it('reads only active vehicles', async () => {
    exec.mockResolvedValue([doc]);
    await expect(repository.findAll()).resolves.toHaveLength(1);
    expect(model.find).toHaveBeenCalledWith({ isActive: true });

    exec.mockResolvedValue(null);
    await expect(repository.findById(id)).resolves.toBeNull();
    expect(model.findOne).toHaveBeenCalledWith({ _id: expect.anything(), isActive: true });
  });

  it('edits only active vehicles', async () => {
    exec.mockResolvedValue(doc);
    await expect(repository.update(id, { color: 'red' })).resolves.toMatchObject({ id });
    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: expect.anything(), isActive: true },
      { $set: { color: 'red' } },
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
