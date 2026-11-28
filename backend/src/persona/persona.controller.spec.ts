import { Test, TestingModule } from '@nestjs/testing';
import { vi } from 'vitest';
import { CreatePersonaDto } from './dto/create-persona.dto.js';
import { UpdatePersonaDto } from './dto/update-persona.dto.js';
import { Persona } from './entities/persona.entity.js';
import { PersonaController } from './persona.controller.js';
import { PersonaService } from './persona.service.js';

describe('PersonaController', () => {
  let controller: PersonaController;

  const mockPersona: Persona = {
    id_persona: '11111111-1111-4111-8111-111111111111',
    nombres: 'Ana',
    apellidos: 'Perez',
    identificacion: '0102030405',
    correo: 'ana.perez@example.com',
    telefono: '0991234567',
    estado: true,
  };

  const mockPersonaService = {
    create: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PersonaController],
      providers: [
        {
          provide: PersonaService,
          useValue: mockPersonaService,
        },
      ],
    }).compile();

    controller = module.get<PersonaController>(PersonaController);
  });

  it('debe crear una persona mediante el servicio', async () => {
    const dto: CreatePersonaDto = {
      nombres: 'Ana',
      apellidos: 'Perez',
      identificacion: '0102030405',
      correo: 'ana.perez@example.com',
      telefono: '0991234567',
    };
    mockPersonaService.create.mockResolvedValue(mockPersona);

    const result = await controller.create(dto);

    expect(mockPersonaService.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockPersona);
  });

  it('debe listar todas las personas', async () => {
    mockPersonaService.findAll.mockResolvedValue([mockPersona]);

    const result = await controller.findAll();

    expect(mockPersonaService.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([mockPersona]);
  });

  it('debe obtener una persona por id', async () => {
    mockPersonaService.findOne.mockResolvedValue(mockPersona);

    const result = await controller.findOne(mockPersona.id_persona);

    expect(mockPersonaService.findOne).toHaveBeenCalledWith(
      mockPersona.id_persona,
    );
    expect(result).toEqual(mockPersona);
  });

  it('debe actualizar una persona por id', async () => {
    const dto: UpdatePersonaDto = { telefono: '0987654321' };
    const updated = { ...mockPersona, ...dto };
    mockPersonaService.update.mockResolvedValue(updated);

    const result = await controller.update(mockPersona.id_persona, dto);

    expect(mockPersonaService.update).toHaveBeenCalledWith(
      mockPersona.id_persona,
      dto,
    );
    expect(result).toEqual(updated);
  });

  it('debe eliminar una persona por id', async () => {
    mockPersonaService.remove.mockResolvedValue(undefined);

    await controller.remove(mockPersona.id_persona);

    expect(mockPersonaService.remove).toHaveBeenCalledWith(
      mockPersona.id_persona,
    );
  });
});
