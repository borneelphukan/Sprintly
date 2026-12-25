import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateApplicationDto, UpdateApplicationDto } from './application.dto';

@Injectable()
export class ApplicationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(candidateId: number, dto: CreateApplicationDto) {
    const job = await this.prisma.jobListing.findUnique({
      where: { id: dto.job_listing_id },
    });
    if (!job) throw new BadRequestException('Job listing not found');

    await this.assertOwnedDocument(candidateId, dto.tailored_cv_id);
    await this.assertOwnedDocument(candidateId, dto.tailored_cover_letter_id);

    return this.prisma.application.upsert({
      where: {
        candidate_id_job_listing_id: {
          candidate_id: candidateId,
          job_listing_id: dto.job_listing_id,
        },
      },
      create: {
        candidate_id: candidateId,
        job_listing_id: dto.job_listing_id,
        status: (dto.status as any) ?? 'SAVED',
        tailored_cv_id: dto.tailored_cv_id ?? null,
        tailored_cover_letter_id: dto.tailored_cover_letter_id ?? null,
        notes: dto.notes ?? null,
      },
      update: {
        status: (dto.status as any) ?? undefined,
        tailored_cv_id: dto.tailored_cv_id ?? undefined,
        tailored_cover_letter_id: dto.tailored_cover_letter_id ?? undefined,
        notes: dto.notes ?? undefined,
      },
      include: { job_listing: true, tailored_cv: true, tailored_cover_letter: true },
    });
  }

  async findAllForCandidate(candidateId: number) {
    return this.prisma.application.findMany({
      where: { candidate_id: candidateId },
      include: { job_listing: true, tailored_cv: true, tailored_cover_letter: true },
      orderBy: { updated_at: 'desc' },
    });
  }

  async findOne(candidateId: number, id: number) {
    const app = await this.prisma.application.findFirst({
      where: { id, candidate_id: candidateId },
      include: { job_listing: true, tailored_cv: true, tailored_cover_letter: true },
    });
    if (!app) throw new NotFoundException(`Application ${id} not found`);
    return app;
  }

  async update(candidateId: number, id: number, dto: UpdateApplicationDto) {
    await this.findOne(candidateId, id);
    await this.assertOwnedDocument(candidateId, dto.tailored_cv_id);
    await this.assertOwnedDocument(candidateId, dto.tailored_cover_letter_id);

    return this.prisma.application.update({
      where: { id },
      data: {
        status: (dto.status as any) ?? undefined,
        tailored_cv_id: dto.tailored_cv_id ?? undefined,
        tailored_cover_letter_id: dto.tailored_cover_letter_id ?? undefined,
        redirected_at: dto.redirected_at ? new Date(dto.redirected_at) : undefined,
        applied_at: dto.applied_at ? new Date(dto.applied_at) : undefined,
        notes: dto.notes ?? undefined,
      },
      include: { job_listing: true, tailored_cv: true, tailored_cover_letter: true },
    });
  }

  async markRedirected(candidateId: number, id: number) {
    await this.findOne(candidateId, id);
    return this.prisma.application.update({
      where: { id },
      data: { status: 'REDIRECTED' as any, redirected_at: new Date() },
      include: { job_listing: true },
    });
  }

  private async assertOwnedDocument(candidateId: number, docId?: number) {
    if (!docId) return;
    const doc = await this.prisma.document.findFirst({
      where: { id: docId, candidate_id: candidateId },
      select: { id: true },
    });
    if (!doc) throw new BadRequestException(`Document ${docId} not found for candidate`);
  }
}
