import {
  describe,
  beforeAll,
  beforeEach,
  afterAll,
  it,
  expect,
} from '@jest/globals';
import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRolDto } from './dto/create-rol.dto.js';
import { Rol } from './entities/rol.entity.js';
import { RolService } from './rol.service.js';

describe('RolService - Integracion', () => {
  let modulo: TestingModule;
  let service: RolService;
  let repo: Repository<Rol>;

  const ejemplo = (): CreateRolDto => ({
    nombre: 'Operador',
    descripcion: 'Administrador del sistema',
    estado: true,
  });

  beforeAll(async () => {
    const password = process.env.DB_TEST_PASSWORD;

    if (!password) {
      throw new Error('Falta DB_TEST_PASSWORD');
    }

    modulo = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          host: '127.0.0.1',
          port: 5435,
          username: 'biblioteca_test',
          password,
          database: 'biblioteca_test_db',
          entities: [Rol],
          synchronize: true,
          retryAttempts: 1,
        }),
        TypeOrmModule.forFeature([Rol]),
      ],
      providers: [RolService],
    }).compile();

    service = modulo.get<RolService>(RolService);
    repo = modulo.get<Repository<Rol>>(getRepositoryToken(Rol));
  }, 30000);

  beforeEach(async () => {
    await repo.clear();
  });

  afterAll(async () => {
    if (modulo) {
      await modulo.close();
    }
  });

  it('I01: guarda rol en PostgreSQL', async () => {
    const dto = ejemplo();
    const resultado = await service.create(dto);
    const guardado = await repo.findOneBy({
      id_rol: resultado.id_rol,
    });

    expect(resultado.id_rol).toBeDefined();
    expect(guardado).not.toBeNull();
    expect(guardado).toMatchObject(dto);
    expect(await repo.count()).toBe(1);
  });

  it('I02: error por nombre duplicado', async () => {
    const dto = ejemplo();

    await service.create(dto);

    const duplicado: CreateRolDto = {
      ...dto,
      descripcion: 'Otro rol con el mismo nombre',
    };

    await expect(service.create(duplicado)).rejects.toThrow(ConflictException);
    expect(await repo.count()).toBe(1);
  });
});
