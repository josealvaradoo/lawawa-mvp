import { INestApplication, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../configure-app';
import type { RouteView } from './dto/route.dto';
import { RoutesController } from './routes.controller';
import { RoutesService } from './routes.service';

const id = '507f1f77bcf86cd799439013';
const points = [
  { x: -34.6, y: -58.38 },
  { x: -34.62, y: -58.4 },
];
const route: RouteView = { id, name: 'Centro', points, isActive: true };
const validBody = { name: 'Centro', points };

describe('RoutesController routes', () => {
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
      controllers: [RoutesController],
      providers: [{ provide: RoutesService, useValue: service }],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => jest.clearAllMocks());
  afterAll(async () => app.close());

  it('POST /routes creates a route', async () => {
    service.create.mockResolvedValue(route);
    await request(app.getHttpServer()).post('/routes').send(validBody).expect(201);
    expect(service.create).toHaveBeenCalledWith(validBody);
  });

  it('POST /routes rejects invalid points', async () => {
    await request(app.getHttpServer())
      .post('/routes')
      .send({ name: 'Centro', points: [{ x: 'bad', y: 1 }] })
      .expect(400);
    expect(service.create).not.toHaveBeenCalled();
  });

  it('GET /routes lists routes', async () => {
    service.findAll.mockResolvedValue([route]);
    const response = await request(app.getHttpServer()).get('/routes').expect(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].id).toBe(id);
  });

  it('GET /routes/:id returns one route', async () => {
    service.findOne.mockResolvedValue(route);
    const response = await request(app.getHttpServer()).get(`/routes/${id}`).expect(200);
    expect(service.findOne).toHaveBeenCalledWith(id);
    expect(response.body.points).toEqual(points);
  });

  it('GET /routes/:id maps a missing route to 404', async () => {
    service.findOne.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).get(`/routes/${id}`).expect(404);
  });

  it('GET /routes/:id rejects a malformed id', async () => {
    await request(app.getHttpServer()).get('/routes/not-an-id').expect(400);
    expect(service.findOne).not.toHaveBeenCalled();
  });

  it('PATCH /routes/:id edits a route', async () => {
    service.update.mockResolvedValue({ ...route, name: 'Nuevo Centro' });
    const response = await request(app.getHttpServer())
      .patch(`/routes/${id}`)
      .send({ name: 'Nuevo Centro' })
      .expect(200);
    expect(service.update).toHaveBeenCalledWith(id, { name: 'Nuevo Centro' });
    expect(response.body.name).toBe('Nuevo Centro');
  });

  it('PATCH /routes/:id rejects an empty body', async () => {
    await request(app.getHttpServer()).patch(`/routes/${id}`).send({}).expect(400);
    expect(service.update).not.toHaveBeenCalled();
  });

  it('DELETE /routes/:id soft-deletes with 204 and no body', async () => {
    service.softDelete.mockResolvedValue(undefined);
    const response = await request(app.getHttpServer()).delete(`/routes/${id}`).expect(204);
    expect(service.softDelete).toHaveBeenCalledWith(id);
    expect(response.text).toBe('');
  });

  it('DELETE /routes/:id maps a missing route to 404', async () => {
    service.softDelete.mockRejectedValue(new NotFoundException());
    await request(app.getHttpServer()).delete(`/routes/${id}`).expect(404);
  });
});
