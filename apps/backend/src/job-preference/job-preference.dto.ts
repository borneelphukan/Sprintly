import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum JobSourceDto {
  ARBEITNOW = 'ARBEITNOW',
  REMOTIVE = 'REMOTIVE',
  JOBICY = 'JOBICY',
  XING = 'XING',
  STEPSTONE = 'STEPSTONE',
  LINKEDIN = 'LINKEDIN',
  OTHER = 'OTHER',
}

export class UpsertJobPreferenceDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  desired_titles?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  desired_locations?: string[];

  @IsOptional()
  @IsBoolean()
  remote_ok?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  employment_types?: string[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  min_salary?: number;

  @IsOptional()
  @IsString()
  salary_currency?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  excluded_companies?: string[];

  @IsOptional()
  @IsArray()
  @IsEnum(JobSourceDto, { each: true })
  sources?: JobSourceDto[];
}
