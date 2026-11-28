import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { CreateRolDto } from './dto/create-rol.dto.js';
import { UpdateRolDto } from './dto/update-rol.dto.js';
import { Rol } from './entities/rol.entity.js';
import { RolController } from './rol.controller.js';
import { RolService } from './rol.service.js';

describe('RolController', () => {
  let controller: RolController;

  const mockRol: Rol = {
    id_rol: '22222222-2222-4222-8222-222222222222',
    nombre: 'Operador',
    descripcion: 'Administrador del sistema',
    estado: true,
  };

  const mockRolService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RolController],
      providers: [
        {
          provide: RolService,
          useValue: mockRolService,
        },
      ],
    }).compile();

    controller = module.get<RolController>(RolController);
  });

  it('debe crear un rol mediante el servicio', async () => {
    const dto: CreateRolDto = {
      nombre: 'Operador',
      descripcion: 'Administrador del sistema',
    };
    mockRolService.create.mockResolvedValue(mockRol);

    const result = await controller.create(dto);

    expect(mockRolService.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockRol);
  });

  it('debe listar todos los roles', async () => {
    mockRolService.findAll.mockResolvedValue([mockRol]);

    const result = await controller.findAll();

    expect(mockRolService.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([mockRol]);
  });

  it('debe obtener un rol por id', async () => {
    mockRolService.findOne.mockResolvedValue(mockRol);

    const result = await controller.findOne(mockRol.id_rol);

    expect(mockRolService.findOne).toHaveBeenCalledWith(mockRol.id_rol);
    expect(result).toEqual(mockRol);
  });

  it('debe actualizar un rol por id', async () => {
    const dto: UpdateRolDto = { descripcion: 'Actualizada' };
    const updated = { ...mockRol, ...dto };
    mockRolService.update.mockResolvedValue(updated);

    const result = await controller.update(mockRol.id_rol, dto);

    expect(mockRolService.update).toHaveBeenCalledWith(mockRol.id_rol, dto);
    expect(result).toEqual(updated);
  });

  it('debe eliminar un rol por id', async () => {
    mockRolService.remove.mockResolvedValue(undefined);

    await controller.remove(mockRol.id_rol);

    expect(mockRolService.remove).toHaveBeenCalledWith(mockRol.id_rol);
  });
});
