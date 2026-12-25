import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateCandidateDto, UpdateCandidateDto } from './candidate.dto';
import { PrismaService } from '../prisma/prisma.service';

const candidateSelect = {
  id: true,
  email: true,
  first_name: true,
  last_name: true,
  phone_number: true,
  address_line_1: true,
  address_line_2: true,
  city: true,
  country: true,
  pin_code: true,
  headline: true,
  cv: true,
  cover_letter: true,
  created_at: true,
  updated_at: true,
} as const;

@Injectable()
export class CandidateService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCandidateDto) {
    const { email, password, first_name, last_name } = dto;
    if (!email || !password || !first_name || !last_name) {
      throw new BadRequestException('All required fields must be provided');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      return await this.prisma.candidate.create({
        data: {
          email,
          password: hashedPassword,
          first_name,
          last_name,
          phone_number: dto.phone_number || null,
          address_line_1: dto.address_line_1 || null,
          address_line_2: dto.address_line_2 || null,
          city: dto.city || null,
          country: dto.country || null,
          pin_code: dto.pin_code || null,
          headline: dto.headline || null,
          cv: dto.cv || null,
          cover_letter: dto.cover_letter || null,
        },
        select: candidateSelect,
      });
    } catch (error: any) {
      console.error('Database Error:', error);
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists');
      }
      throw new InternalServerErrorException('Failed to create candidate');
    }
  }

  async findAll() {
    return this.prisma.candidate.findMany({ select: candidateSelect });
  }

  async findOne(id: number) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id },
      select: candidateSelect,
    });

    if (!candidate) {
      throw new NotFoundException(`Candidate with ID ${id} not found`);
    }
    return candidate;
  }

  async getMe(id: number) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id },
      select: {
        ...candidateSelect,
        preference: true,
        documents: {
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!candidate) {
      throw new NotFoundException(`Candidate with ID ${id} not found`);
    }
    return candidate;
  }

  async update(id: number, dto: UpdateCandidateDto) {
    if (
      dto.email !== undefined ||
      dto.first_name !== undefined ||
      dto.last_name !== undefined
    ) {
      throw new BadRequestException(
        'Email, first name, and last name cannot be changed',
      );
    }
    try {
      return await this.prisma.candidate.update({
        where: { id },
        data: {
          email: dto.email ?? undefined,
          first_name: dto.first_name ?? undefined,
          last_name: dto.last_name ?? undefined,
          phone_number: dto.phone_number ?? undefined,
          address_line_1: dto.address_line_1 ?? undefined,
          address_line_2: dto.address_line_2 ?? undefined,
          city: dto.city ?? undefined,
          country: dto.country ?? undefined,
          pin_code: dto.pin_code ?? undefined,
          headline: dto.headline ?? undefined,
          cv: dto.cv ?? undefined,
          cover_letter: dto.cover_letter ?? undefined,
        },
        select: candidateSelect,
      });
    } catch (error: any) {
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists.');
      }
      if (error.code === 'P2025') {
        throw new NotFoundException(`Candidate with ID ${id} not found`);
      }
      console.error('Error updating candidate:', error);
      throw new InternalServerErrorException('Failed to update candidate.');
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.candidate.delete({
        where: { id },
        select: candidateSelect,
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`Candidate with ID ${id} not found`);
      }
      throw new InternalServerErrorException('Failed to delete candidate.');
    }
  }
}
