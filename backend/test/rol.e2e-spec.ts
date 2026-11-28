import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module.js';
import { Rol } from './../src/rol/entities/rol.entity.js';

describe('Rol (Integracion / E2E)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;
  let createdId: string;

  const testNombre = 'ROL_E2E_TEST';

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
    await dataSource.getRepository(Rol).delete({ nombre: testNombre });
  });

  afterAll(async () => {
    if (dataSource?.isInitialized) {
      await dataSource.getRepository(Rol).delete({ nombre: testNombre });
    }
    if (app) {
      await app.close();
    }
  });

  it('POST /rol -> crea un rol valido (201)', async () => {
    const response = await request(app.getHttpServer())
      .post('/rol')
      .send({
        nombre: testNombre,
        descripcion: 'Rol de prueba E2E',
      })
      .expect(201);

    expect(response.body).toHaveProperty('id_rol');
    expect(response.body.nombre).toBe(testNombre);
    expect(response.body.estado).toBe(true);
    createdId = response.body.id_rol;
  });

  it('POST /rol -> rechaza nombre duplicado (409)', async () => {
    await request(app.getHttpServer())
      .post('/rol')
      .send({ nombre: testNombre })
      .expect(409);
  });

  it('POST /rol -> rechaza nombre vacio (400)', async () => {
    await request(app.getHttpServer())
      .post('/rol')
      .send({ nombre: '' })
      .expect(400);
  });

  it('GET /rol -> lista los roles incluyendo el creado (200)', async () => {
    const response = await request(app.getHttpServer())
      .get('/rol')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
    const found = response.body.find((r: Rol) => r.id_rol === createdId);
    expect(found).toBeDefined();
  });

  it('GET /rol/:id -> obtiene el rol por UUID (200)', async () => {
    const response = await request(app.getHttpServer())
      .get(`/rol/${createdId}`)
      .expect(200);

    expect(response.body.id_rol).toBe(createdId);
  });

  it('PATCH /rol/:id -> actualiza descripcion del rol (200)', async () => {
    const response = await request(app.getHttpServer())
      .patch(`/rol/${createdId}`)
      .send({ descripcion: 'Descripcion actualizada' })
      .expect(200);

    expect(response.body.descripcion).toBe('Descripcion actualizada');
  });

  it('DELETE /rol/:id -> elimina el rol y luego GET devuelve 404', async () => {
    await request(app.getHttpServer())
      .delete(`/rol/${createdId}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/rol/${createdId}`)
      .expect(404);
  });
});
