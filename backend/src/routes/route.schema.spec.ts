import { Global, Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { createConnection, type Schema } from 'mongoose';
import { Route } from './route.schema';
import { RoutesModule } from './route.module';

@Global()
@Module({
  providers: [{ provide: getConnectionToken(), useValue: createConnection() }],
  exports: [getConnectionToken()],
})
class DetachedConnectionModule {}

describe('Route schema', () => {
  let schema: Schema;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DetachedConnectionModule, RoutesModule],
    }).compile();
    const model = moduleRef.get(getModelToken(Route.name));
    expect(model.modelName).toBe('Route');
    schema = model.schema;
  });

  it('declares name, isActive and an array of x/y points without subdocument ids', () => {
    expect(schema.path('name')?.instance).toBe('String');
    expect(schema.path('isActive')?.instance).toBe('Boolean');

    const points = schema.path('points') as unknown as { schema: Schema & { options: { _id?: boolean } } };
    expect(points.instance).toBe('Array');
    expect(points.schema.path('x')?.instance).toBe('Number');
    expect(points.schema.path('y')?.instance).toBe('Number');
    expect(points.schema.options._id).toBe(false);
  });
});
