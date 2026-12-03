import { jest, describe, beforeEach, it, expect } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CreatePersonaDto } from './dto/create-persona.dto.js';
import { UpdatePersonaDto } from './dto/update-persona.dto.js';
import { Persona } from './entities/persona.entity.js';
import { PersonaService } from './persona.service.js';

describe('PersonaService', () => {
  let service: PersonaService;

  const mockPersona: Persona = {
    id_persona: '550e8400-e29b-41d4-a716-446655440000',
    nombres: 'Ana',
    apellidos: 'Perez',
    identificacion: '1720856433',
    correo: 'ana.perez@example.com',
    telefono: '0991234567',
    estado: true,
  };

  const mockRepository = {
    findOne: jest.fn<() => Promise<Persona | null>>(),
    find: jest.fn<() => Promise<Persona[]>>(),
    create: jest.fn<(dto: CreatePersonaDto) => Persona>(),
    save: jest.fn<(persona: Persona) => Promise<Persona>>(),
    remove: jest.fn<(persona: Persona) => Promise<Persona>>(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        {
          provide: getRepositoryToken(Persona),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  describe('create', () => {
    it('C01: crea y guarda una persona cuando la identificacion no existe', async () => {
      const dto: CreatePersonaDto = {
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: '1720856433',
        correo: 'ana.perez@example.com',
        telefono: '0991234567',
      };
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockPersona);
      mockRepository.save.mockResolvedValue(mockPersona);

      const result = await service.create(dto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { identificacion: dto.identificacion },
      });
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockPersona);
      expect(result).toEqual(mockPersona);
    });

    it('C02: lanza ConflictException si la identificacion ya existe', async () => {
      const dto: CreatePersonaDto = {
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: '1720856433',
        correo: 'ana.perez@example.com',
      };
      mockRepository.findOne.mockResolvedValue(mockPersona);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(mockRepository.create).not.toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('C03: propaga el error si falla el guardado en base de datos', async () => {
      const dto: CreatePersonaDto = {
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: '1720856433',
        correo: 'ana.perez@example.com',
      };
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockPersona);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(dto)).rejects.toThrow('Database error');
      expect(mockRepository.create).toHaveBeenCalledWith(dto);
      expect(mockRepository.save).toHaveBeenCalledWith(mockPersona);
    });
  });

  describe('findAll', () => {
    it('C04: retorna el listado completo de personas', async () => {
      const personas = [mockPersona];
      mockRepository.find.mockResolvedValue(personas);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual(personas);
    });
  });

  describe('findOne', () => {
    it('C05: retorna una persona existente por su id_persona', async () => {
      mockRepository.findOne.mockResolvedValue(mockPersona);

      const result = await service.findOne(mockPersona.id_persona);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_persona: mockPersona.id_persona },
      });
      expect(result).toEqual(mockPersona);
    });

    it('C06: rechaza un ID que no existe con NotFoundException', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockPersona.id_persona)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_persona: mockPersona.id_persona },
      });
    });
  });

  describe('update', () => {
    it('C07: actualiza los datos de una persona existente', async () => {
      const dto: UpdatePersonaDto = { telefono: '0987654321' };
      const existingPersona = { ...mockPersona };
      const updatedPersona = { ...mockPersona, ...dto };
      mockRepository.findOne.mockResolvedValue(existingPersona);
      mockRepository.save.mockResolvedValue(updatedPersona);

      const result = await service.update(mockPersona.id_persona, dto);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_persona: mockPersona.id_persona },
      });
      expect(mockRepository.save).toHaveBeenCalledWith(updatedPersona);
      expect(result.telefono).toBe('0987654321');
    });

    it('C08: lanza NotFoundException al actualizar una persona inexistente', async () => {
      const dto: UpdatePersonaDto = { telefono: '0987654321' };
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update(mockPersona.id_persona, dto)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('C09: elimina una persona existente', async () => {
      mockRepository.findOne.mockResolvedValue(mockPersona);
      mockRepository.remove.mockResolvedValue(mockPersona);

      await service.remove(mockPersona.id_persona);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_persona: mockPersona.id_persona },
      });
      expect(mockRepository.remove).toHaveBeenCalledWith(mockPersona);
    });

    it('C10: lanza NotFoundException al eliminar una persona inexistente', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(mockPersona.id_persona)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.remove).not.toHaveBeenCalled();
    });
  });
});
