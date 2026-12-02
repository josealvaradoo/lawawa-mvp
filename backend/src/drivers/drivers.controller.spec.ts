import { INestApplication, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../configure-app';
import type { DriverView } from './dto/driver.dto';
import { DriversController } from './drivers.controller';
import { DriversService } from './drivers.service';

const id = '507f1f77bcf86cd799439011';
const driver: DriverView = {
  id,
  firstName: 'Ana',
  lastName: 'Perez',
  birthdate: new Date('1990-01-01T00:00:00.000Z'),
  dni: '12345678',
  email: 'ana@example.com',
  phoneNumber: '+5491112345678',
  avatar: 'https://example.com/ana.png',
  isActive: true,
};
const validBody = {
  firstName: 'Ana',
  lastName: 'Perez',
  birthdate: '1990-01-01T00:00:00.000Z',
  dni: '12345678',
  email: 'ana@example.com',
  phoneNumber: '+5491112345678',
  avatar: 'https://example.com/ana.png',
};

describe('DriversController routes', () => {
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
      controllers: [DriversController],
      providers: [{ provide: DriversService, useValue: service }],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => jest.clearAllMocks());
  afterAll(async () => app.close());

  it('POST /api/drivers creates a driver', async () => {
    service.create.mockResolvedValue(driver);
    await request(app.getHttpServer()).post('/api/drivers').send(validBody).expect(201);
    expect(service.create).toHaveBeenCalledWith({ ...validBody, birthdate: new Date(validBody.birthdate) });
  });

  it('POST /api/drivers rejects invalid input', async () => {
    await request(app.getHttpServer())
      .post('/api/drivers')
      .send({ ...validBody, email: 'not-an-email' })
      .expect(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it('GET /api/drivers lists drivers', async () => {
    service.findAll.mockResolvedValue([driver]);
    const response = await request(app.getHttpServer()).get('/api/drivers').expect(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(id);
  });

  it('GET /api/drivers/:id returns one driver', async () => {
    service.findOne.mockResolvedValue(driver);
    const response = await request(app.getHttpServer()).get(`/api/drivers/${id}`).expect(200);
    expect(service.findOne).toHaveBeenCalledWith(id);
    expect(response.body.email).toBe(validBody.email);
  });

  it('GET /api/drivers/:id maps a missing driver to 404', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).get(`/api/drivers/${id}`).expect(404);
  });

  it('GET /api/drivers/:id rejects a malformed id', async () => {
    await request(app.getHttpServer()).get('/api/drivers/not-an-id').expect(400);
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('PATCH /api/drivers/:id edits a driver', async () => {
    service.update.mockResolvedValue({ ...driver, firstName: 'Anna' });
    const response = await request(app.getHttpServer())
      .patch(`/api/drivers/${id}`)
      .send({ firstName: 'Anna' })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(id, { firstName: 'Anna' });
    expect(response.body.firstName).toBe('Anna');
  });

  it('PATCH /api/drivers/:id rejects an empty body', async () => {
    await request(app.getHttpServer()).patch(`/api/drivers/${id}`).send({}).expect(400);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('DELETE /api/drivers/:id soft-deletes with 204 and no body', async () => {
    service.softDelete.mockResolvedValue(undefined);
    const response = await request(app.getHttpServer()).delete(`/api/drivers/${id}`).expect(204);
    expect(service.softDelete).toHaveBeenCalledWith(id);
    expect(response.text).toBe('');
  });

  it('DELETE /api/drivers/:id maps a missing driver to 404', async () => {
    service.softDelete.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).delete(`/api/drivers/${id}`).expect(404);
  });
});
