import { Global, Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { createConnection, type Schema } from 'mongoose';
import { Vehicle } from './vehicle.schema';
import { VehiclesModule } from './vehicle.module';

@Global()
@Module({
  providers: [{ provide: getConnectionToken(), useValue: createConnection() }],
  exports: [getConnectionToken()],
})
class DetachedConnectionModule {}

describe('Vehicle schema', () => {
  let schema: Schema;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DetachedConnectionModule, VehiclesModule],
    }).compile();
    const model = moduleRef.get(getModelToken(Vehicle.name));
    expect(model.modelName).toBe('Vehicle');
    schema = model.schema;
  });

  it('declares every field with its MongoDB type', () => {
    const expected: Record<string, string> = {
      name: 'String',
      brand: 'String',
      model: 'String',
      plate: 'String',
      maxPassengers: 'Number',
      color: 'String',
      isActive: 'Boolean',
    };

    for (const [field, instance] of Object.entries(expected)) {
      expect(schema.path(field)?.instance).toBe(instance);
    }
  });
});
