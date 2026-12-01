import { Global, Module } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { createConnection, type Schema } from 'mongoose';
import { Driver } from './driver.schema';
import { DriversModule } from './driver.module';

@Global()
@Module({
  providers: [{ provide: getConnectionToken(), useValue: createConnection() }],
  exports: [getConnectionToken()],
})
class DetachedConnectionModule {}

describe('Driver schema', () => {
  let schema: Schema;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [DetachedConnectionModule, DriversModule],
    }).compile();
    const model = moduleRef.get(getModelToken(Driver.name));
    expect(model.modelName).toBe('Driver');
    schema = model.schema;
  });

  it('declares every field with its MongoDB type', () => {
    const expected: Record<string, string> = {
      firstName: 'String',
      lastName: 'String',
      birthdate: 'Date',
      dni: 'String',
      email: 'String',
      phoneNumber: 'String',
      avatar: 'String',
      isActive: 'Boolean',
    };

    for (const [field, instance] of Object.entries(expected)) {
      expect(schema.path(field)?.instance).toBe(instance);
    }
  });
});
