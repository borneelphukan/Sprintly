import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateJobSeekerDto, UpdateJobSeekerDto } from './job_seeker.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobSeekerService {
  constructor(private readonly prisma: PrismaService) {}

  async create({
    email,
    password,
    first_name,
    last_name,
    phone_number,
    profile_picture,
    address_line_1,
    address_line_2,
    city,
    pin_code,
    cv,
  }: CreateJobSeekerDto) {
    if (!email || !password || !first_name || !last_name) {
      throw new BadRequestException('All required fields must be provided');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await this.prisma.jobSeeker.create({
        data: {
          email,
          password: hashedPassword,
          first_name,
          last_name,
          phone_number: phone_number || null,
          profile_picture: profile_picture || null,
          address_line_1: address_line_1 || null,
          address_line_2: address_line_2 || null,
          city: city || null,
          pin_code: pin_code || null,
          cv: cv || null,
        },
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          profile_picture: true,
          address_line_1: true,
          address_line_2: true,
          city: true,
          pin_code: true,
          cv: true,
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
      throw new InternalServerErrorException('Failed to create job seeker');
    }
  }

  async findAll() {
    return this.prisma.jobSeeker.findMany({
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        profile_picture: true,
        address_line_1: true,
        address_line_2: true,
        city: true,
        pin_code: true,
        cv: true,
        created_at: true,
        updated_at: true,
      },
    });
  }

  async findOne(id: number) {
    const jobSeeker = await this.prisma.jobSeeker.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        profile_picture: true,
        address_line_1: true,
        address_line_2: true,
        city: true,
        pin_code: true,
        cv: true,
        created_at: true,
        updated_at: true,
      },
    });

    if (!jobSeeker)
      throw new NotFoundException(`Job seeker with ID ${id} not found`);
    return jobSeeker;
  }

  async update(
    id: number,
    {
      email,
      first_name,
      last_name,
      phone_number,
      profile_picture,
      address_line_1,
      address_line_2,
      city,
      pin_code,
      cv,
    }: UpdateJobSeekerDto,
  ) {
    try {
      const result = await this.prisma.jobSeeker.update({
        where: { id },
        data: {
          email: email ?? undefined,
          first_name: first_name ?? undefined,
          last_name: last_name ?? undefined,
          phone_number: phone_number ?? undefined,
          profile_picture: profile_picture ?? undefined,
          address_line_1: address_line_1 ?? undefined,
          address_line_2: address_line_2 ?? undefined,
          city: city ?? undefined,
          pin_code: pin_code ?? undefined,
          cv: cv ?? undefined,
        },
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          profile_picture: true,
          address_line_1: true,
          address_line_2: true,
          city: true,
          pin_code: true,
          cv: true,
          created_at: true,
          updated_at: true,
        },
      });
      return result;
    } catch (error) {
      if (error.code === 'P2002')
        throw new ConflictException('Email already exists.');
      if (error.code === 'P2025')
        throw new NotFoundException(`Job seeker with ID ${id} not found`);
      console.error('Error updating job seeker:', error);
      throw new InternalServerErrorException('Failed to update job seeker.');
    }
  }

  async remove(id: number) {
    try {
      const result = await this.prisma.jobSeeker.delete({
        where: { id },
        select: {
          id: true,
          email: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          profile_picture: true,
          address_line_1: true,
          address_line_2: true,
          city: true,
          pin_code: true,
          cv: true,
        },
      });
      return result;
    } catch (error) {
      if (error.code === 'P2025')
        throw new NotFoundException(`Job seeker with ID ${id} not found`);
      throw new InternalServerErrorException('Failed to delete job seeker.');
    }
  }
}
