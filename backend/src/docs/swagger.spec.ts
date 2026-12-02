import { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { createConnection } from 'mongoose';
import request from 'supertest';
import { AppModule } from '../app.module';
import { configureApp } from '../configure-app';
import { setupSwagger } from './swagger';

describe('Swagger documentation', () => {
  let app: INestApplication;
  let document: Record<string, any>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(getConnectionToken())
      .useValue(createConnection())
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    setupSwagger(app);
    await app.init();

    const response = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    document = response.body;
  });

  afterAll(async () => app.close());

  it('documents all five endpoints of every module', () => {
    const expectedMethods: Record<string, string[]> = {
      '/api/drivers': ['post', 'get'],
      '/api/drivers/{id}': ['get', 'patch', 'delete'],
      '/api/vehicles': ['post', 'get'],
      '/api/vehicles/{id}': ['get', 'patch', 'delete'],
      '/api/routes': ['post', 'get'],
      '/api/routes/{id}': ['get', 'patch', 'delete'],
      '/api/duties': ['post', 'get'],
      '/api/duties/{id}': ['get', 'patch', 'delete'],
    };

    for (const [path, methods] of Object.entries(expectedMethods)) {
      expect(document.paths[path]).toBeDefined();
      for (const method of methods) {
        expect(document.paths[path][method]).toBeDefined();
      }
    }
  });

  it('includes Zod request schemas, response models and the overlap conflict', () => {
    const json = JSON.stringify(document);
    for (const field of [
      'firstName',
      'maxPassengers',
      'points',
      'vehicleId',
      'driverId',
      'startAt',
      'endAt',
    ]) {
      expect(json).toContain(field);
    }
    for (const model of [
      'DriverResponseDto',
      'VehicleResponseDto',
      'RouteResponseDto',
      'DutyResponseDto',
    ]) {
      expect(document.components.schemas[model]).toBeDefined();
    }

    expect(document.paths['/api/duties'].post.responses['409']).toBeDefined();
    expect(document.paths['/api/duties/{id}'].patch.responses['409']).toBeDefined();
    expect(document.paths['/api/drivers'].post.requestBody).toBeDefined();
  });
});
