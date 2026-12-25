import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';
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
        raw_payload: (dto.raw_payload as any) ?? undefined,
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
        raw_payload: (dto.raw_payload as any) ?? undefined,
      },
    });
  }

  async findAll(query: JobSearchQueryDto) {
    const take = query.limit || 100;
    const page = query.page && query.page > 0 ? query.page : 1;
    const skip = query.page ? (page - 1) * take : 0;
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
      take,
      skip,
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

  async getDetails(id: number) {
    const job = await this.findOne(id);
    const providerUrl = job.apply_url || job.source_url;

    // Best description from stored record / raw payload (full content).
    const raw = (job.raw_payload || {}) as Record<string, any>;
    const rawDescription =
      (typeof raw.description === 'string' && raw.description) ||
      (typeof raw.jobDescription === 'string' && raw.jobDescription) ||
      (typeof raw.jobExcerpt === 'string' && raw.jobExcerpt) ||
      null;
    const storedDescription =
      rawDescription && (!job.description || rawDescription.length > job.description.length)
        ? rawDescription
        : job.description;

    let resolvedUrl = job.official_apply_url || providerUrl;
    let pageTitle: string | null = job.title;
    let pageContent: string | null = null;

    try {
      resolvedUrl = await this.resolveActualJobUrl(job.source, providerUrl);
      const page = await this.fetchPageContent(resolvedUrl);
      pageTitle = page.title || job.title;
      pageContent = page.content || null;
    } catch {
      // fall back to stored description when the target page can't be fetched
    }

    const description = pageContent || storedDescription || null;

    return {
      ...job,
      description,
      provider_url: providerUrl,
      resolved_url: resolvedUrl,
      apply_url: job.apply_url || job.source_url,
      page_title: pageTitle,
      page_content: pageContent,
    };
  }

  private async resolveActualJobUrl(source: string, url: string): Promise<string> {
    try {
      const host = new URL(url).hostname.toLowerCase();
      const isProviderPage =
        host.includes('remotive.com') ||
        host.includes('jobicy.com') ||
        host.includes('arbeitnow.com');
      if (!isProviderPage) return url;

      const html = await this.fetchHtml(url);
      const links = this.extractLinks(html, url);
      const badHosts = ['remotive.com', 'jobicy.com', 'arbeitnow.com', 'google.', 'facebook.com', 'twitter.com', 'x.com', 'linkedin.com/company', 'instagram.com', 't.me', 'youtube.com', 'reddit.com', 'chatgpt.com', 'lemon.io/for-developers'];
      const preferred = ['greenhouse.io', 'lever.co', 'ashbyhq.com', 'workday', 'myworkdayjobs', 'smartrecruiters', 'teamtailor', 'breezy.hr', 'wellfound.com', 'apply', 'careers', 'jobs', 'vacancy'];

      const external = links.filter((l) => {
        try {
          const h = new URL(l).hostname.toLowerCase();
          return !badHosts.some((b) => h.includes(b) || l.includes(b));
        } catch {
          return false;
        }
      });

      const scored = external
        .map((l) => {
          const low = l.toLowerCase();
          let score = 0;
          for (const p of preferred) if (low.includes(p)) score += 5;
          if (low.includes('/job') || low.includes('/career') || low.includes('/vacan') || low.includes('/apply')) score += 3;
          if (low.includes('utm_source=')) score += 1;
          return { l, score };
        })
        .sort((a, b) => b.score - a.score);

      if (scored.length > 0 && scored[0].score > 0) return scored[0].l;
      // For arbeitnow, the listing url is often already the destination; otherwise keep first external.
      if (external.length > 0 && source !== 'ARBEITNOW') return external[0];
      return url;
    } catch {
      return url;
    }
  }

  private extractLinks(html: string, baseUrl: string): string[] {
    const out: string[] = [];
    const regex = /href=["']([^"'#]+)["']/gi;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(html)) !== null) {
      try {
        const abs = new URL(m[1], baseUrl).toString();
        if (abs.startsWith('http')) out.push(abs);
      } catch {
        // ignore
      }
    }
    return Array.from(new Set(out));
  }

  private async fetchHtml(url: string): Promise<string> {
    this.assertSafeUrl(url);
    const res = await fetch(url, {
      signal: AbortSignal.timeout(12000),
      headers: {
        Accept: 'text/html,application/xhtml+xml',
        'User-Agent': 'Sprintly/1.0 (job-aggregator)',
      },
      redirect: 'follow',
    });
    if (!res.ok) {
      throw new BadGatewayException(`Failed to fetch job page (${res.status}).`);
    }
    const text = await res.text();
    return text.slice(0, 500_000);
  }

  private async fetchPageContent(url: string): Promise<{ title: string | null; content: string | null }> {
    const html = await this.fetchHtml(url);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)
      || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["']/i);
    const title = this.decodeHtml(
      (ogTitle?.[1] || titleMatch?.[1] || '').trim(),
    ) || null;

    // prefer main/article content
    const mainMatch =
      html.match(/<main[\s\S]*?<\/main>/i) ||
      html.match(/<article[\s\S]*?<\/article>/i) ||
      html.match(/<body[\s\S]*?<\/body>/i);
    const contentHtml = mainMatch?.[0] || html;
    const content = this.htmlToText(contentHtml).slice(0, 12000) || null;
    return { title, content };
  }

  private htmlToText(html: string): string {
    return this.decodeHtml(
      html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h1|h2|h3|h4|h5|h6|tr|section|article)>/gi, '\n')
        .replace(/<li[^>]*>/gi, '- ')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  private decodeHtml(input: string): string {
    return input
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&#(\d+);/g, (_, code) => {
        const n = Number(code);
        return Number.isFinite(n) ? String.fromCharCode(n) : '';
      });
  }

  private assertSafeUrl(url: string) {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new BadGatewayException('Invalid job URL.');
    }
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new BadGatewayException('Unsupported job URL protocol.');
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('172.16.') ||
      host.endsWith('.local')
    ) {
      throw new BadGatewayException('Blocked job URL host.');
    }
  }
}
