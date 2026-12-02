import { ConflictException, INestApplication, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../configure-app';
import type { DutyView } from './dto/duty.dto';
import { DutiesController } from './duties.controller';
import { DutiesService } from './duties.service';

const id = '507f1f77bcf86cd799439014';
const routeId = '507f1f77bcf86cd799439013';
const vehicleId = '507f1f77bcf86cd799439012';
const driverId = '507f1f77bcf86cd799439011';
const startAt = '2026-01-01T08:00:00.000Z';
const endAt = '2026-01-01T10:00:00.000Z';
const duty: DutyView = {
  id,
  routeId,
  vehicleId,
  driverId,
  startAt: new Date(startAt),
  endAt: new Date(endAt),
  isActive: true,
};
const validBody = { routeId, vehicleId, driverId, startAt, endAt };

describe('DutiesController routes', () => {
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
      controllers: [DutiesController],
      providers: [{ provide: DutiesService, useValue: service }],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => jest.clearAllMocks());
  afterAll(async () => app.close());

  it('POST /api/duties creates a duty', async () => {
    service.create.mockResolvedValue(duty);
    await request(app.getHttpServer()).post('/api/duties').send(validBody).expect(201);
    expect(service.create).toHaveBeenCalledWith({
      ...validBody,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
    });
  });

  it('POST /api/duties rejects an end before the start', async () => {
    await request(app.getHttpServer())
      .post('/api/duties')
      .send({ ...validBody, endAt: '2026-01-01T07:00:00.000Z' })
      .expect(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it('POST /api/duties maps an overlap to 409', async () => {
    service.create.mockRejectedValue(new ConflictException());
    await request(app.getHttpServer()).post('/api/duties').send(validBody).expect(409);
  });

  it('GET /api/duties lists duties', async () => {

    service.findAll.mockResolvedValue([duty]);
    const response = await request(app.getHttpServer()).get('/api/duties').expect(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(id);
  });

  it('GET /api/duties/:id returns one duty', async () => {
    service.findOne.mockResolvedValue(duty);
    const response = await request(app.getHttpServer()).get(`/api/duties/${id}`).expect(200);
    expect(service.findOne).toHaveBeenCalledWith(id);
    expect(response.body.vehicleId).toBe(vehicleId);
  });

  it('GET /api/duties/:id maps a missing duty to 404', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).get(`/api/duties/${id}`).expect(404);
  });

  it('GET /api/duties/:id rejects a malformed id', async () => {
    await request(app.getHttpServer()).get('/api/duties/not-an-id').expect(400);
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('PATCH /api/duties/:id edits a duty', async () => {
    service.update.mockResolvedValue({ ...duty, driverId: '507f1f77bcf86cd799439015' });
    const response = await request(app.getHttpServer())
      .patch(`/api/duties/${id}`)
      .send({ driverId: '507f1f77bcf86cd799439015' })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(id, { driverId: '507f1f77bcf86cd799439015' });
    expect(response.body.driverId).toBe('507f1f77bcf86cd799439015');
  });

  it('PATCH /api/duties/:id rejects an empty body', async () => {
    await request(app.getHttpServer()).patch(`/api/duties/${id}`).send({}).expect(400);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('DELETE /api/duties/:id soft-deletes with 204 and no body', async () => {
    service.softDelete.mockResolvedValue(undefined);
    const response = await request(app.getHttpServer()).delete(`/api/duties/${id}`).expect(204);
    expect(service.softDelete).toHaveBeenCalledWith(id);
    expect(response.text).toBe('');
  });

  it('DELETE /api/duties/:id maps a missing duty to 404', async () => {
    service.softDelete.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).delete(`/api/duties/${id}`).expect(404);
  });
});
