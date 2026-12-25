import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export enum JobSourceDto {
  ARBEITNOW = 'ARBEITNOW',
  REMOTIVE = 'REMOTIVE',
  JOBICY = 'JOBICY',
  XING = 'XING',
  STEPSTONE = 'STEPSTONE',
  LINKEDIN = 'LINKEDIN',
  OTHER = 'OTHER',
}

export class CreateJobListingDto {
  @IsEnum(JobSourceDto)
  source: JobSourceDto;

  @IsOptional()
  @IsString()
  external_id?: string;

  @IsUrl()
  source_url: string;

  @IsString()
  title: string;

  @IsString()
  company_name: string;

  @IsOptional()
  @IsUrl()
  company_website?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  employment_type?: string;

  @IsOptional()
  @IsUrl()
  apply_url?: string;

  @IsOptional()
  @IsUrl()
  official_apply_url?: string;

  @IsOptional()
  @IsDateString()
  posted_at?: string;

  @IsOptional()
  raw_payload?: unknown;
}

export class UpdateJobListingDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() company_name?: string;
  @IsOptional() @IsUrl() company_website?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() employment_type?: string;
  @IsOptional() @IsUrl() apply_url?: string;
  @IsOptional() @IsUrl() official_apply_url?: string;
  @IsOptional() @IsDateString() posted_at?: string;
}

export class JobSearchQueryDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsString() location?: string;
  @IsOptional() @IsEnum(JobSourceDto) source?: JobSourceDto;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
}

export enum PublicContractTypeDto {
  ANY = 'ANY',
  FULLTIME = 'FULLTIME',
  PARTTIME = 'PARTTIME',
  CONTRACT = 'CONTRACT',
  INTERNSHIP = 'INTERNSHIP',
}

export class PublicJobSearchDto {
  @IsOptional() @IsString() @MaxLength(100) field?: string;
  @IsOptional() @IsString() @MaxLength(100) position?: string;
  @IsOptional() @IsEnum(PublicContractTypeDto) contractType?: PublicContractTypeDto;
  @IsOptional() @IsString() @MaxLength(100) location?: string;
  @IsOptional() @IsString() @MaxLength(100) country?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number;
}
