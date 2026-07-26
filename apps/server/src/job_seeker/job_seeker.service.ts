import {
  Injectable,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateJobSeekerDto, UpdateJobSeekerDto } from './job_seeker.dto';
import pool from '@/config/database';

@Injectable()
export class JobSeekerService {
  private jobSeekerFields =
    'id, email, first_name, last_name, phone_number, profile_picture, address_line_1, address_line_2, city, pin_code, cv, created_at, updated_at';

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
      const result = await pool.query(
        `INSERT INTO job_seeker(
          email, password, first_name, last_name, phone_number,
          profile_picture, address_line_1, address_line_2, city, pin_code, cv
        ) VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) 
        RETURNING ${this.jobSeekerFields}`,
        [
          email,
          hashedPassword,
          first_name,
          last_name,
          phone_number || null,
          profile_picture || null,
          address_line_1,
          address_line_2 || null,
          city,
          pin_code,
          cv || null,
        ],
      );

      if (!result.rows[0]) {
        throw new InternalServerErrorException('Job seeker creation failed');
      }

      return result.rows[0];
    } catch (error) {
      console.error('Database Error:', error);
      if (error.code === '23505') {
        throw new ConflictException('Email already exists');
      }
      throw new InternalServerErrorException('Failed to create job seeker');
    }
  }

  async findAll() {
    return (await pool.query(`SELECT ${this.jobSeekerFields} FROM job_seeker`))
      .rows;
  }

  async findOne(id: number) {
    const jobSeeker = (
      await pool.query(
        `SELECT ${this.jobSeekerFields} FROM job_seeker WHERE id = $1`,
        [id],
      )
    ).rows[0];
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
      const result = await pool.query(
        `UPDATE job_seeker SET 
          email = COALESCE($1, email),
          first_name = COALESCE($2, first_name),
          last_name = COALESCE($3, last_name),
          phone_number = COALESCE($4, phone_number),
          profile_picture = COALESCE($5, profile_picture),
          address_line_1 = COALESCE($6, address_line_1),
          address_line_2 = COALESCE($7, address_line_2),
          city = COALESCE($8, city),
          pin_code = COALESCE($9, pin_code),
          cv = COALESCE($10, cv),
          updated_at = NOW()
        WHERE id = $11 RETURNING ${this.jobSeekerFields}`,
        [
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
          id,
        ],
      );
      if (!result.rows[0])
        throw new NotFoundException(`Job seeker with ID ${id} not found`);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505')
        throw new ConflictException('Email already exists.');
      console.error('Error updating job seeker:', error);
      throw new InternalServerErrorException('Failed to update job seeker.');
    }
  }

  async remove(id: number) {
    const result = await pool.query(
      `DELETE FROM job_seeker WHERE id = $1 RETURNING ${this.jobSeekerFields.replace(
        /, created_at, updated_at/g,
        '',
      )}`,
      [id],
    );
    if (!result.rows[0])
      throw new NotFoundException(`Job seeker with ID ${id} not found`);
    return result.rows[0];
  }
}
