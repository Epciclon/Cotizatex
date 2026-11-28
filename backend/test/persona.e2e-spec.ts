import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { Persona } from './../src/persona/entities/persona.entity.js';

describe('Persona (Integracion / E2E)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let createdId: string;

  const testIdentificacion = 'E2E-TEST-001';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    dataSource = moduleFixture.get(DataSource);
    await dataSource
      .getRepository(Persona)
      .delete({ identificacion: testIdentificacion });
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource
        .getRepository(Persona)
        .delete({ identificacion: testIdentificacion });
    }
    if (app) {
      await app.close();
    }
  });

  it('POST /persona -> crea una persona valida (201)', async () => {
    const response = await request(app.getHttpServer())
      .post('/persona')
      .send({
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: testIdentificacion,
        correo: 'ana.e2e@example.com',
        telefono: '0991234567',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id_persona');
    expect(response.body.identificacion).toBe(testIdentificacion);
    expect(response.body.estado).toBe(true);
    createdId = response.body.id_persona;
  });

  it('POST /persona -> rechaza identificacion duplicada (409)', async () => {
    await request(app.getHttpServer())
      .post('/persona')
      .send({
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: testIdentificacion,
        correo: 'ana.e2e@example.com',
      })
      .expect(409);
  });

  it('POST /persona -> rechaza correo invalido (400)', async () => {
    await request(app.getHttpServer())
      .post('/persona')
      .send({
        nombres: 'Carlos',
        apellidos: 'Lopez',
        identificacion: 'E2E-INVALID-001',
        correo: 'correo-invalido',
      })
      .expect(400);
  });

  it('GET /persona -> lista las personas incluyendo la creada (200)', async () => {
    const response = await request(app.getHttpServer())
      .get('/persona')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    const found = response.body.find(
      (p: Persona) => p.id_persona === createdId,
    );
    expect(found).toBeDefined();
    expect(found.identificacion).toBe(testIdentificacion);
  });

  it('GET /persona/:id -> obtiene la persona por UUID (200)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/persona/${createdId}`)
      .expect(200);

    expect(response.body.id_persona).toBe(createdId);
    expect(response.body.nombres).toBe('Ana');
  });

  it('GET /persona/:id -> rechaza UUID con formato invalido (400)', async () => {
    await request(app.getHttpServer())
      .get('/persona/no-es-uuid')
      .expect(400);
  });

  it('PATCH /persona/:id -> actualiza telefono de la persona (200)', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/persona/${createdId}`)
      .send({ telefono: '0987654321' })
      .expect(200);

    expect(response.body.telefono).toBe('0987654321');
  });

  it('DELETE /persona/:id -> elimina la persona y luego GET devuelve 404', async () => {
    await request(app.getHttpServer())
      .delete(`/persona/${createdId}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/persona/${createdId}`)
      .expect(404);
  });
});
