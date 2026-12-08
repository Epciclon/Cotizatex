import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreateRolDto } from './dto/create-rol.dto.js';
import { UpdateRolDto } from './dto/update-rol.dto.js';
import { Rol } from './entities/rol.entity.js';
import { RolService } from './rol.service.js';

describe('RolService', () => {
  let service: RolService;

  const mockRol: Rol = {
    id_rol: '660e8400-e29b-41d4-a716-446655440000',
    nombre: 'Operador',
    descripcion: 'Administrador del sistema',
    estado: true,
  };

  const mockRepository = {
    findOne: jest.fn<() => Promise<Rol | null>>(),
    find: jest.fn<() => Promise<Rol[]>>(),
    create: jest.fn<(dto: CreateRolDto) => Rol>(),
    save: jest.fn<(rol: Rol) => Promise<Rol>>(),
    remove: jest.fn<(rol: Rol) => Promise<Rol>>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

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
    it('C01: crea y guarda un rol cuando el nombre no existe', async () => {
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

    it('C02: lanza ConflictException si el nombre del rol ya existe', async () => {
      const dto: CreateRolDto = { nombre: 'Operador' };
      mockRepository.findOne.mockResolvedValue(mockRol);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(mockRepository.create).not.toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('C03: propaga el error si falla el guardado en base de datos', async () => {
      const dto: CreateRolDto = { nombre: 'Operador' };
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockRol);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(dto)).rejects.toThrow('Database error');
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockRol);
    });
  });

  describe('findAll', () => {
    it('C04: retorna el listado completo de roles', async () => {
      const roles = [mockRol];
      mockRepository.find.mockResolvedValue(roles);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual(roles);
    });
  });

  describe('findOne', () => {
    it('C05: retorna un rol existente por su id_rol', async () => {
      mockRepository.findOne.mockResolvedValue(mockRol);

      const result = await service.findOne(mockRol.id_rol);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_rol: mockRol.id_rol },
      });
      expect(result).toEqual(mockRol);
    });

    it('C06: rechaza un ID que no existe con NotFoundException', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockRol.id_rol)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_rol: mockRol.id_rol },
      });
    });
  });

  describe('update', () => {
    it('C07: actualiza los datos de un rol existente', async () => {
      const dto: UpdateRolDto = { descripcion: 'Descripcion actualizada' };
      const existingRol = { ...mockRol };
      const updatedRol = { ...mockRol, ...dto };
      mockRepository.findOne.mockResolvedValue(existingRol);
      mockRepository.save.mockResolvedValue(updatedRol);

      const result = await service.update(mockRol.id_rol, dto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_rol: mockRol.id_rol },
      });
      expect(mockRepository.save).toHaveBeenCalledWith(updatedRol);
      expect(result.descripcion).toBe('Descripcion actualizada');
    });

    it('C08: lanza NotFoundException al actualizar un rol inexistente', async () => {
      const dto: UpdateRolDto = { descripcion: 'Descripcion actualizada' };
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockRol.id_rol, dto)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('C09: elimina un rol existente', async () => {
      mockRepository.findOne.mockResolvedValue(mockRol);
      mockRepository.remove.mockResolvedValue(mockRol);

      await service.remove(mockRol.id_rol);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_rol: mockRol.id_rol },
      });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockRol);
    });

    it('C10: lanza NotFoundException al eliminar un rol inexistente', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(mockRol.id_rol)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.remove).not.toHaveBeenCalled();
    });
  });
});
