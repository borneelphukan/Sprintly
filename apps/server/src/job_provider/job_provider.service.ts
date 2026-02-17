import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateJobProviderDto, UpdateJobProviderDto } from './job_provider.dto';
import pool from '@/config/database';

@Injectable()
export class JobProviderService {
  private jobProviderFields =
    'id, company_name, address_line_1, address_line_2, city, pin_code, email, first_name, last_name, phone_number, created_at, updated_at';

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
      const result = await pool.query(
        `INSERT INTO job_provider(
          company_name, address_line_1, address_line_2, city, pin_code, 
          email, first_name, last_name, phone_number, password
        ) VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
        RETURNING ${this.jobProviderFields}`,
        [
          company_name,
          address_line_1,
          address_line_2 || null,
          city,
          pin_code,
          email,
          first_name,
          last_name,
          phone_number,
          hashedPassword,
        ],
      );

      if (!result.rows[0]) {
        throw new InternalServerErrorException('Job provider creation failed');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Database Error:', error);
      if (error.code === '23505') {
        throw new ConflictException('Email already exists');
      }
      throw new InternalServerErrorException('Failed to create job provider');
    }
  }

  async findAll() {
    return (
      await pool.query(`SELECT ${this.jobProviderFields} FROM job_provider`)
    ).rows;
  }

  async findOne(id: number) {
    const jobProvider = (
      await pool.query(
        `SELECT ${this.jobProviderFields} FROM job_provider WHERE id = $1`,
        [id],
      )
    ).rows[0];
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
      const result = await pool.query(
        `UPDATE job_provider SET 
          company_name = COALESCE($1, company_name),
          address_line_1 = COALESCE($2, address_line_1),
          address_line_2 = COALESCE($3, address_line_2),
          city = COALESCE($4, city),
          pin_code = COALESCE($5, pin_code),
          email = COALESCE($6, email),
          first_name = COALESCE($7, first_name),
          last_name = COALESCE($8, last_name),
          phone_number = COALESCE($9, phone_number),
          updated_at = NOW()
        WHERE id = $10 RETURNING ${this.jobProviderFields}`,
        [
          company_name,
          address_line_1,
          address_line_2,
          city,
          pin_code,
          email,
          first_name,
          last_name,
          phone_number,
          id,
        ],
      );
      if (!result.rows[0])
        throw new NotFoundException(`Job provider with ID ${id} not found`);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505')
        throw new ConflictException('Email already exists.');
      console.error('Error updating job provider:', error);
      throw new InternalServerErrorException('Failed to update job provider.');
    }
  }

  async remove(id: number) {
    const result = await pool.query(
      `DELETE FROM job_provider WHERE id = $1 RETURNING ${this.jobProviderFields.replace(
        /, created_at, updated_at/g,
        '',
      )}`,
      [id],
    );
    if (!result.rows[0])
      throw new NotFoundException(`Job provider with ID ${id} not found`);
    return result.rows[0];
  }
}
