import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export enum DocumentTypeDto {
  CV_DRAFT = 'CV_DRAFT',
  COVER_LETTER_DRAFT = 'COVER_LETTER_DRAFT',
  CV_TAILORED = 'CV_TAILORED',
  COVER_LETTER_TAILORED = 'COVER_LETTER_TAILORED',
}

export class CreateDocumentDto {
  @IsEnum(DocumentTypeDto)
  type: DocumentTypeDto;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  job_listing_id?: number;
}

export class UpdateDocumentDto {
  @IsOptional()
  @IsString()
  extracted_text?: string;
}
