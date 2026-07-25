import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateJobProviderDto, UpdateJobProviderDto } from './job_provider.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobProviderService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createJobProviderDto: CreateJobProviderDto) {
    const {
      company_name,
      address_line_1,
      address_line_2,
      city,
      pin_code,
      email,
      first_name,
      last_name,
      phone_number,
      password,
    } = createJobProviderDto;

    if (!email || !password || !first_name || !last_name || !company_name) {
      throw new BadRequestException('All required fields must be provided');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await this.prisma.jobProvider.create({
        data: {
          company_name,
          address_line_1,
          address_line_2: address_line_2 || null,
          city,
          pin_code,
          email,
          first_name,
          last_name,
          phone_number,
          password: hashedPassword,
        },
        select: {
          id: true,
          company_name: true,
          address_line_1: true,
          address_line_2: true,
          city: true,
          pin_code: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          created_at: true,
          updated_at: true,
        },
      });

      return result;
    } catch (error) {
      console.error('Database Error:', error);
      if (error.code === 'P2002') {
        throw new ConflictException('Email already exists');
      }
      throw new InternalServerErrorException('Failed to create job provider');
    }
  }

  async findAll() {
    return this.prisma.jobProvider.findMany({
      select: {
        id: true,
        company_name: true,
        address_line_1: true,
        address_line_2: true,
        city: true,
        pin_code: true,
        email: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        created_at: true,
        updated_at: true,
      },
    });
  }

  async findOne(id: number) {
    const jobProvider = await this.prisma.jobProvider.findUnique({
      where: { id },
      select: {
        id: true,
        company_name: true,
        address_line_1: true,
        address_line_2: true,
        city: true,
        pin_code: true,
        email: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!jobProvider)
      throw new NotFoundException(`Job provider with ID ${id} not found`);
    return jobProvider;
  }

  async update(id: number, updateJobProviderDto: UpdateJobProviderDto) {
    const {
      company_name,
      address_line_1,
      address_line_2,
      city,
      pin_code,
      email,
      first_name,
      last_name,
      phone_number,
    } = updateJobProviderDto;

    try {
      const result = await this.prisma.jobProvider.update({
        where: { id },
        data: {
          company_name: company_name ?? undefined,
          address_line_1: address_line_1 ?? undefined,
          address_line_2: address_line_2 ?? undefined,
          city: city ?? undefined,
          pin_code: pin_code ?? undefined,
          email: email ?? undefined,
          first_name: first_name ?? undefined,
          last_name: last_name ?? undefined,
          phone_number: phone_number ?? undefined,
        },
        select: {
          id: true,
          company_name: true,
          address_line_1: true,
          address_line_2: true,
          city: true,
          pin_code: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          created_at: true,
          updated_at: true,
        },
      });
      return result;
    } catch (error) {
      if (error.code === 'P2002')
        throw new ConflictException('Email already exists.');
      if (error.code === 'P2025')
        throw new NotFoundException(`Job provider with ID ${id} not found`);
      console.error('Error updating job provider:', error);
      throw new InternalServerErrorException('Failed to update job provider.');
    }
  }

  async remove(id: number) {
    try {
      const result = await this.prisma.jobProvider.delete({
        where: { id },
        select: {
          id: true,
          company_name: true,
          address_line_1: true,
          address_line_2: true,
          city: true,
          pin_code: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
        },
      });
      return result;
    } catch (error) {
      if (error.code === 'P2025')
        throw new NotFoundException(`Job provider with ID ${id} not found`);
      throw new InternalServerErrorException('Failed to delete job provider.');
    }
  }
}
