import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';
import { CreateRolDto } from './dto/create-rol.dto.js';
import { UpdateRolDto } from './dto/update-rol.dto.js';
import { Rol } from './entities/rol.entity.js';
import { RolService } from './rol.service.js';

describe('RolService', () => {
  let service: RolService;

  const mockRol: Rol = {
    id_rol: '22222222-2222-4222-8222-222222222222',
    nombre: 'Operador',
    descripcion: 'Administrador del sistema',
    estado: true,
  };

  const mockRepository = {
    findOne: vi.fn(),
    find: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolService,
        {
          provide: getRepositoryToken(Rol),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<RolService>(RolService);
  });

  describe('create', () => {
    it('debe crear y guardar un rol cuando el nombre no existe', async () => {
      const dto: CreateRolDto = {
        nombre: 'Operador',
        descripcion: 'Administrador del sistema',
      };

      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockRol);
      mockRepository.save.mockResolvedValue(mockRol);

      const result = await service.create(dto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { nombre: dto.nombre },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockRol);
      expect(result).toEqual(mockRol);
    });

    it('debe lanzar ConflictException si el nombre del rol ya existe', async () => {
      const dto: CreateRolDto = { nombre: 'Operador' };
      mockRepository.findOne.mockResolvedValue(mockRol);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar el listado de roles', async () => {
      mockRepository.find.mockResolvedValue([mockRol]);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockRol]);
    });
  });

  describe('findOne', () => {
    it('debe retornar un rol por su id_rol', async () => {
      mockRepository.findOne.mockResolvedValue(mockRol);

      const result = await service.findOne(mockRol.id_rol);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_rol: mockRol.id_rol },
      });
      expect(result).toEqual(mockRol);
    });

    it('debe lanzar NotFoundException si el rol no existe', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockRol.id_rol)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('debe actualizar un rol existente', async () => {
      const dto: UpdateRolDto = { descripcion: 'Nueva descripcion' };
      const updated = { ...mockRol, ...dto };

      mockRepository.findOne.mockResolvedValue({ ...mockRol });
      mockRepository.save.mockResolvedValue(updated);

      const result = await service.update(mockRol.id_rol, dto);

      expect(mockRepository.save).toHaveBeenCalledWith(updated);
      expect(result.descripcion).toBe('Nueva descripcion');
    });

    it('debe lanzar NotFoundException al actualizar un rol inexistente', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(mockRol.id_rol, { descripcion: 'Nueva descripcion' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar un rol existente', async () => {
      mockRepository.findOne.mockResolvedValue(mockRol);
      mockRepository.remove.mockResolvedValue(mockRol);

      await service.remove(mockRol.id_rol);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockRol);
    });

    it('debe lanzar NotFoundException al eliminar un rol inexistente', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(mockRol.id_rol)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.remove).not.toHaveBeenCalled();
    });
  });
});
