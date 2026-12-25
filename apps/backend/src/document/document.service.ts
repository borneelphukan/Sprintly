import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDocumentDto, UpdateDocumentDto } from './document.dto';

@Injectable()
export class DocumentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    candidateId: number,
    dto: CreateDocumentDto,
    file: { originalname: string; filename: string; mimetype: string },
  ) {
    if (!file) throw new BadRequestException('File is required');

    const fileUrl = `/uploads/documents/${file.filename}`;
    const doc = await this.prisma.document.create({
      data: {
        candidate_id: candidateId,
        type: dto.type as any,
        file_name: file.originalname,
        file_url: fileUrl,
        mime_type: file.mimetype,
        job_listing_id: dto.job_listing_id ?? null,
      },
    });

    // Keep Candidate quick-access fields in sync for draft documents.
    if (dto.type === 'CV_DRAFT') {
      await this.prisma.candidate.update({
        where: { id: candidateId },
        data: { cv: fileUrl },
      });
    }
    if (dto.type === 'COVER_LETTER_DRAFT') {
      await this.prisma.candidate.update({
        where: { id: candidateId },
        data: { cover_letter: fileUrl },
      });
    }

    return doc;
  }

  async findAllForCandidate(candidateId: number, type?: string) {
    return this.prisma.document.findMany({
      where: {
        candidate_id: candidateId,
        ...(type ? { type: type as any } : {}),
      },
      orderBy: { created_at: 'desc' },
    });
  }

  async findOne(candidateId: number, id: number) {
    const doc = await this.prisma.document.findFirst({
      where: { id, candidate_id: candidateId },
    });
    if (!doc) throw new NotFoundException(`Document ${id} not found`);
    return doc;
  }

  async update(candidateId: number, id: number, dto: UpdateDocumentDto) {
    await this.findOne(candidateId, id);
    return this.prisma.document.update({
      where: { id },
      data: {
        extracted_text: dto.extracted_text ?? undefined,
      },
    });
  }

  async remove(candidateId: number, id: number) {
    await this.findOne(candidateId, id);
    return this.prisma.document.delete({ where: { id } });
  }
}
