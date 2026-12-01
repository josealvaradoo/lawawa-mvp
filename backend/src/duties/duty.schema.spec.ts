import { Global, Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { createConnection, type Schema } from 'mongoose';
import { Duty } from './duty.schema';
import { DutiesModule } from './duty.module';

@Global()
@Module({
  providers: [{ provide: getConnectionToken(), useValue: createConnection() }],
  exports: [getConnectionToken()],
})
class DetachedConnectionModule {}

describe('Duty schema', () => {
  let schema: Schema;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DetachedConnectionModule, DutiesModule],
    }).compile();
    const model = moduleRef.get(getModelToken(Duty.name));
    expect(model.modelName).toBe('Duty');
    schema = model.schema;
  });

  it('declares dates and active flag with their MongoDB types', () => {
    expect(schema.path('startAt')?.instance).toBe('Date');
    expect(schema.path('endAt')?.instance).toBe('Date');
    expect(schema.path('isActive')?.instance).toBe('Boolean');
  });

  it('stores route, vehicle and driver ids as ObjectIds with populated refs', () => {
    const expectedRefs: Record<string, string> = {
      routeId: 'Route',
      vehicleId: 'Vehicle',
      driverId: 'Driver',
    };

    for (const [field, refName] of Object.entries(expectedRefs)) {
      const path = schema.path(field);
      expect(path?.instance).toBe('ObjectId');
      const ref = (path?.options as { ref?: unknown } | undefined)?.ref;
      expect(ref).toBe(refName);
    }
  });
});
