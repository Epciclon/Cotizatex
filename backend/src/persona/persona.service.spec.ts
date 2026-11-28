import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { vi } from 'vitest';
import { CreatePersonaDto } from './dto/create-persona.dto.js';
import { UpdatePersonaDto } from './dto/update-persona.dto.js';
import { Persona } from './entities/persona.entity.js';
import { PersonaService } from './persona.service.js';

describe('PersonaService', () => {
  let service: PersonaService;

  const mockPersona: Persona = {
    id_persona: '11111111-1111-4111-8111-111111111111',
    nombres: 'Ana',
    apellidos: 'Perez',
    identificacion: '0102030405',
    correo: 'ana.perez@example.com',
    telefono: '0991234567',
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
    it('debe crear y guardar una persona cuando la identificacion no existe', async () => {
      const dto: CreatePersonaDto = {
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: '0102030405',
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

    it('debe lanzar ConflictException si la identificacion ya existe', async () => {
      const dto: CreatePersonaDto = {
        nombres: 'Ana',
        apellidos: 'Perez',
        identificacion: '0102030405',
        correo: 'ana.perez@example.com',
      };

      mockRepository.findOne.mockResolvedValue(mockPersona);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
      expect(mockRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('debe retornar el listado de personas', async () => {
      mockRepository.find.mockResolvedValue([mockPersona]);

      const result = await service.findAll();

      expect(mockRepository.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual([mockPersona]);
    });
  });

  describe('findOne', () => {
    it('debe retornar una persona por su id_persona', async () => {
      mockRepository.findOne.mockResolvedValue(mockPersona);

      const result = await service.findOne(mockPersona.id_persona);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id_persona: mockPersona.id_persona },
      });
      expect(result).toEqual(mockPersona);
    });

    it('debe lanzar NotFoundException si la persona no existe', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(mockPersona.id_persona)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('debe actualizar los datos de una persona existente', async () => {
      const dto: UpdatePersonaDto = { telefono: '0987654321' };
      const updatedPersona = { ...mockPersona, ...dto };

      mockRepository.findOne.mockResolvedValue({ ...mockPersona });
      mockRepository.save.mockResolvedValue(updatedPersona);

      const result = await service.update(mockPersona.id_persona, dto);

      expect(mockRepository.save).toHaveBeenCalledWith(updatedPersona);
      expect(result.telefono).toBe('0987654321');
    });

    it('debe lanzar NotFoundException al actualizar una persona inexistente', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(mockPersona.id_persona, { telefono: '0987654321' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('debe eliminar una persona existente', async () => {
      mockRepository.findOne.mockResolvedValue(mockPersona);
      mockRepository.remove.mockResolvedValue(mockPersona);

      await service.remove(mockPersona.id_persona);

      expect(mockRepository.remove).toHaveBeenCalledWith(mockPersona);
    });

    it('debe lanzar NotFoundException al eliminar una persona inexistente', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(mockPersona.id_persona)).rejects.toThrow(
        NotFoundException,
      );
      expect(mockRepository.remove).not.toHaveBeenCalled();
    });
  });
});
