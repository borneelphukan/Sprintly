import { IsEnum, IsInt, IsOptional, IsString, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';

export enum ApplicationStatusDto {
  SAVED = 'SAVED',
  TAILORED = 'TAILORED',
  REDIRECTED = 'REDIRECTED',
  APPLIED = 'APPLIED',
  INTERVIEW = 'INTERVIEW',
  REJECTED = 'REJECTED',
  OFFER = 'OFFER',
}

export class CreateApplicationDto {
  @Type(() => Number)
  @IsInt()
  job_listing_id: number;

  @IsOptional()
  @IsEnum(ApplicationStatusDto)
  status?: ApplicationStatusDto;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tailored_cv_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tailored_cover_letter_id?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateApplicationDto {
  @IsOptional()
  @IsEnum(ApplicationStatusDto)
  status?: ApplicationStatusDto;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tailored_cv_id?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  tailored_cover_letter_id?: number;

  @IsOptional()
  @IsDateString()
  redirected_at?: string;

  @IsOptional()
  @IsDateString()
  applied_at?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
