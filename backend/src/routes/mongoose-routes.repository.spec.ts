import type { Model } from 'mongoose';
import type { Route } from './route.schema';
import { MongooseRoutesRepository } from './mongoose-routes.repository';

const id = '507f1f77bcf86cd799439013';
const doc = {
  _id: id,
  name: 'Centro',
  points: [{ x: -34.6, y: -58.38 }],
  isActive: true,
};

describe('MongooseRoutesRepository', () => {
  const exec = jest.fn();
  const model = {
    create: jest.fn(),
    find: jest.fn(() => ({ exec })),
    findOne: jest.fn(() => ({ exec })),
    findOneAndUpdate: jest.fn(() => ({ exec })),
    updateOne: jest.fn(() => ({ exec })),
  };
  const repository = new MongooseRoutesRepository(model as unknown as Model<Route>);

  beforeEach(() => jest.clearAllMocks());

  it('creates routes as active', async () => {
    model.create.mockResolvedValue(doc);
    await expect(repository.create({ name: 'Centro' } as never)).resolves.toMatchObject({ id });
    expect(model.create).toHaveBeenCalledWith(expect.objectContaining({ isActive: true }));
  });

  it('reads only active routes and maps points without subdocument ids', async () => {
    exec.mockResolvedValue([doc]);
    const result = await repository.findAll();
    expect(model.find).toHaveBeenCalledWith({ isActive: true });
    expect(result[0].points).toEqual([{ x: -34.6, y: -58.38 }]);

    exec.mockResolvedValue(null);
    await expect(repository.findById(id)).resolves.toBeNull();
    expect(model.findOne).toHaveBeenCalledWith({ _id: expect.anything(), isActive: true });
  });

  it('edits only active routes', async () => {
    exec.mockResolvedValue(doc);
    await expect(repository.update(id, { name: 'Centro 2' })).resolves.toMatchObject({ id });
    expect(model.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: expect.anything(), isActive: true },
      { $set: { name: 'Centro 2' } },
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
