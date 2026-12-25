import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertJobPreferenceDto } from './job-preference.dto';

@Injectable()
export class JobPreferenceService {
  constructor(private readonly prisma: PrismaService) {}

  async getForCandidate(candidateId: number) {
    return this.prisma.jobPreference.findUnique({
      where: { candidate_id: candidateId },
    });
  }

  async upsertForCandidate(candidateId: number, dto: UpsertJobPreferenceDto) {
    const data: any = {
      desired_titles: dto.desired_titles ?? undefined,
      desired_locations: dto.desired_locations ?? undefined,
      remote_ok: dto.remote_ok ?? undefined,
      employment_types: dto.employment_types ?? undefined,
      min_salary: dto.min_salary ?? undefined,
      salary_currency: dto.salary_currency ?? undefined,
      keywords: dto.keywords ?? undefined,
      excluded_companies: dto.excluded_companies ?? undefined,
      sources: (dto.sources as any) ?? undefined,
    };

    return this.prisma.jobPreference.upsert({
      where: { candidate_id: candidateId },
      create: {
        candidate_id: candidateId,
        desired_titles: dto.desired_titles ?? [],
        desired_locations: dto.desired_locations ?? [],
        remote_ok: dto.remote_ok ?? true,
        employment_types: dto.employment_types ?? [],
        min_salary: dto.min_salary ?? null,
        salary_currency: dto.salary_currency ?? null,
        keywords: dto.keywords ?? [],
        excluded_companies: dto.excluded_companies ?? [],
        sources: (dto.sources as any) ?? [],
      },
      update: data,
    });
  }
}
