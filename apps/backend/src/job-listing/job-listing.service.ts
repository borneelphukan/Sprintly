import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateJobListingDto,
  JobSearchQueryDto,
  UpdateJobListingDto,
} from './job-listing.dto';

@Injectable()
export class JobListingService {
  constructor(private readonly prisma: PrismaService) {}

  async getCandidateCountry(candidateId: number) {
    return this.prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { country: true },
    });
  }

  async create(dto: CreateJobListingDto) {
    return this.prisma.jobListing.upsert({
      where: { source_url: dto.source_url },
      create: {
        source: dto.source as any,
        external_id: dto.external_id ?? null,
        source_url: dto.source_url,
        title: dto.title,
        company_name: dto.company_name,
        company_website: dto.company_website ?? null,
        location: dto.location ?? null,
        description: dto.description ?? null,
        employment_type: dto.employment_type ?? null,
        apply_url: dto.apply_url ?? null,
        official_apply_url: dto.official_apply_url ?? null,
        posted_at: dto.posted_at ? new Date(dto.posted_at) : null,
      },
      update: {
        title: dto.title,
        company_name: dto.company_name,
        company_website: dto.company_website ?? undefined,
        location: dto.location ?? undefined,
        description: dto.description ?? undefined,
        employment_type: dto.employment_type ?? undefined,
        apply_url: dto.apply_url ?? undefined,
        official_apply_url: dto.official_apply_url ?? undefined,
        posted_at: dto.posted_at ? new Date(dto.posted_at) : undefined,
        external_id: dto.external_id ?? undefined,
      },
    });
  }

  async findAll(query: JobSearchQueryDto) {
    return this.prisma.jobListing.findMany({
      where: {
        ...(query.source ? { source: query.source as any } : {}),
        ...(query.location
          ? { location: { contains: query.location, mode: 'insensitive' } }
          : {}),
        ...(query.q
          ? {
              OR: [
                { title: { contains: query.q, mode: 'insensitive' } },
                { company_name: { contains: query.q, mode: 'insensitive' } },
                { description: { contains: query.q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: [{ posted_at: 'desc' }, { created_at: 'desc' }],
      take: query.limit || 100,
    });
  }

  async findOne(id: number) {
    const listing = await this.prisma.jobListing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException(`Job listing ${id} not found`);
    return listing;
  }

  async update(id: number, dto: UpdateJobListingDto) {
    await this.findOne(id);
    return this.prisma.jobListing.update({
      where: { id },
      data: {
        title: dto.title ?? undefined,
        company_name: dto.company_name ?? undefined,
        company_website: dto.company_website ?? undefined,
        location: dto.location ?? undefined,
        description: dto.description ?? undefined,
        employment_type: dto.employment_type ?? undefined,
        apply_url: dto.apply_url ?? undefined,
        official_apply_url: dto.official_apply_url ?? undefined,
        posted_at: dto.posted_at ? new Date(dto.posted_at) : undefined,
      },
    });
  }
}
