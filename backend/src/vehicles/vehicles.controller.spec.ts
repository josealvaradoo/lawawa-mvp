import { INestApplication, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../configure-app';
import type { VehicleView } from './dto/vehicle.dto';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';

const id = '507f1f77bcf86cd799439012';
const vehicle: VehicleView = {
  id,
  name: 'Linea 1',
  brand: 'Mercedes',
  model: 'Conecto',
  plate: 'AB123CD',
  maxPassengers: 42,
  color: 'blue',
  isActive: true,
};
const validBody = {
  name: 'Linea 1',
  brand: 'Mercedes',
  model: 'Conecto',
  plate: 'AB123CD',
  maxPassengers: 42,
  color: 'blue',
};

describe('VehiclesController routes', () => {
  let app: INestApplication;
  const service = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [VehiclesController],
      providers: [{ provide: VehiclesService, useValue: service }],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => jest.clearAllMocks());
  afterAll(async () => app.close());

  it('POST /api/vehicles creates a vehicle', async () => {
    service.create.mockResolvedValue(vehicle);
    await request(app.getHttpServer()).post('/api/vehicles').send(validBody).expect(201);
    expect(service.create).toHaveBeenCalledWith(validBody);
  });

  it('POST /api/vehicles rejects invalid input', async () => {
    await request(app.getHttpServer())
      .post('/api/vehicles')
      .send({ ...validBody, maxPassengers: -1 })
      .expect(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it('GET /api/vehicles lists vehicles', async () => {
    service.findAll.mockResolvedValue([vehicle]);
    const response = await request(app.getHttpServer()).get('/api/vehicles').expect(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(id);
  });

  it('GET /api/vehicles/:id returns one vehicle', async () => {
    service.findOne.mockResolvedValue(vehicle);
    const response = await request(app.getHttpServer()).get(`/api/vehicles/${id}`).expect(200);
    expect(service.findOne).toHaveBeenCalledWith(id);
    expect(response.body.plate).toBe(validBody.plate);
  });

  it('GET /api/vehicles/:id maps a missing vehicle to 404', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).get(`/api/vehicles/${id}`).expect(404);
  });

  it('GET /api/vehicles/:id rejects a malformed id', async () => {
    await request(app.getHttpServer()).get('/api/vehicles/not-an-id').expect(400);
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('PATCH /api/vehicles/:id edits a vehicle', async () => {
    service.update.mockResolvedValue({ ...vehicle, color: 'red' });
    const response = await request(app.getHttpServer())
      .patch(`/api/vehicles/${id}`)
      .send({ color: 'red' })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(id, { color: 'red' });
    expect(response.body.color).toBe('red');
  });

  it('PATCH /api/vehicles/:id rejects an empty body', async () => {
    await request(app.getHttpServer()).patch(`/api/vehicles/${id}`).send({}).expect(400);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('DELETE /api/vehicles/:id soft-deletes with 204 and no body', async () => {
    service.softDelete.mockResolvedValue(undefined);
    const response = await request(app.getHttpServer()).delete(`/api/vehicles/${id}`).expect(204);
    expect(service.softDelete).toHaveBeenCalledWith(id);
    expect(response.text).toBe('');
  });

  it('DELETE /api/vehicles/:id maps a missing vehicle to 404', async () => {
    service.softDelete.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).delete(`/api/vehicles/${id}`).expect(404);
  });
});
