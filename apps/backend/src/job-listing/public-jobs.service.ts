import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CreateJobListingDto, JobSourceDto } from './job-listing.dto';

export type PublicJobSearchParams = {
  field?: string;
  position?: string;
  contractType?: string;
  location?: string;
  country?: string;
  limit?: number;
};

type ArbeitnowJob = {
  slug: string;
  company_name: string;
  title: string;
  description?: string;
  remote?: boolean;
  url: string;
  tags?: string[];
  job_types?: string[];
  location?: string;
  created_at?: number;
};

type RemotiveJob = {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category?: string;
  tags?: string[];
  job_type?: string;
  publication_date?: string;
  candidate_required_location?: string;
  description?: string;
};

type JobicyJob = {
  id: number;
  url: string;
  jobTitle: string;
  companyName: string;
  jobIndustry?: string[];
  jobType?: string[];
  jobGeo?: string;
  pubDate?: string;
  jobExcerpt?: string;
};

@Injectable()
export class PublicJobsService {
  async fetchAll(
    params: PublicJobSearchParams,
  ): Promise<{ jobs: CreateJobListingDto[]; sources: string[] }> {
    const [arbeitnow, remotive, jobicy] = await Promise.allSettled([
      this.fetchArbeitnow(params),
      this.fetchRemotive(params),
      this.fetchJobicy(params),
    ]);

    const jobs: CreateJobListingDto[] = [];
    const sources: string[] = [];

    const push = (
      result: PromiseSettledResult<CreateJobListingDto[]>,
      source: string,
    ) => {
      if (result.status === 'fulfilled') {
        jobs.push(...result.value);
        sources.push(source);
      }
    };

    push(arbeitnow, 'ARBEITNOW');
    push(remotive, 'REMOTIVE');
    push(jobicy, 'JOBICY');

    // If every source failed, surface a useful error.
    if (sources.length === 0) {
      const reason =
        (arbeitnow as PromiseRejectedResult).reason?.message ||
        'No job source could be reached.';
      throw new BadGatewayException(reason);
    }

    return { jobs: this.dedupe(jobs), sources };
  }

  private async fetchArbeitnow(
    params: PublicJobSearchParams,
  ): Promise<CreateJobListingDto[]> {
    const base = process.env.ARBEITNOW_API_URL;
    if (!base) {
      throw new ServiceUnavailableException('ARBEITNOW_API_URL is not configured.');
    }

    const limit = Math.min(Math.max(params.limit || 10, 1), 25);
    const q = this.query(params);
    const contract = this.contract(params);

    // Arbeitnow is primarily Germany/EU focused; only query when the selected
    // country is Germany or not one of our non-EU supported countries.
    if (params.country && !['Germany'].includes(params.country)) {
      return [];
    }

    const results: CreateJobListingDto[] = [];
    for (let page = 1; page <= 3 && results.length < limit; page++) {
      const url = new URL(base);
      url.searchParams.set('page', String(page));
      const payload = await this.getJson<{ data?: ArbeitnowJob[] }>(url);
      const items = Array.isArray(payload?.data) ? payload.data : [];
      if (items.length === 0) break;

      for (const item of items) {
        if (results.length >= limit) break;
        if (!this.matchesQuery(item.title, `${item.company_name} ${item.tags?.join(' ') || ''} ${item.description || ''}`, q)) {
          continue;
        }
        const itemContract = this.normalizeArbeitnowContract(item);
        if (contract !== 'ANY' && itemContract && itemContract !== contract) continue;
        if (contract === 'CONTRACT' && !itemContract && !/contract/i.test((item.job_types || []).join(' '))) continue;
        if (!this.matchesLocation(item.location || '', params)) continue;

        results.push({
          source: JobSourceDto.ARBEITNOW,
          external_id: item.slug,
          source_url: item.url,
          apply_url: item.url,
          title: this.clean(item.title),
          company_name: this.clean(item.company_name) || 'Unknown company',
          location: this.normalizeLocation(item.location, item.remote, params.country || 'Germany'),
          description: this.clean(item.description || '').slice(0, 500) || undefined,
          employment_type: itemContract || (contract !== 'ANY' ? contract : undefined),
          posted_at: item.created_at
            ? new Date(item.created_at * 1000).toISOString()
            : undefined,
        });
      }
    }
    return results;
  }

  private async fetchRemotive(
    params: PublicJobSearchParams,
  ): Promise<CreateJobListingDto[]> {
    const base = process.env.REMOTIVE_API_URL;
    if (!base) {
      throw new ServiceUnavailableException('REMOTIVE_API_URL is not configured.');
    }

    const limit = Math.min(Math.max(params.limit || 10, 1), 25);
    const q = this.query(params);
    const url = new URL(base);
    if (q) url.searchParams.set('search', q);
    url.searchParams.set('limit', String(Math.max(limit * 3, 25)));

    const payload = await this.getJson<{ jobs?: RemotiveJob[] }>(url);
    const items = Array.isArray(payload?.jobs) ? payload.jobs : [];
    const contract = this.contract(params);
    const results: CreateJobListingDto[] = [];

    for (const item of items) {
      if (results.length >= limit) break;
      if (!this.matchesQuery(item.title, `${item.category || ''} ${item.tags?.join(' ') || ''} ${item.description || ''}`, q)) {
        continue;
      }
      const itemContract = this.normalizeRemotiveContract(item.job_type);
      if (contract !== 'ANY' && itemContract && itemContract !== contract) continue;
      if (!this.matchesRemotiveLocation(item.candidate_required_location || '', params)) continue;

      results.push({
        source: JobSourceDto.REMOTIVE,
        external_id: String(item.id),
        source_url: item.url,
        apply_url: item.url,
        title: this.clean(item.title),
        company_name: this.clean(item.company_name) || 'Unknown company',
        location: this.clean(item.candidate_required_location || '') || 'Remote',
        description: this.clean(item.description || '').slice(0, 500) || undefined,
        employment_type: itemContract || undefined,
        posted_at: item.publication_date
          ? new Date(item.publication_date).toISOString()
          : undefined,
      });
    }
    return results;
  }

  private async fetchJobicy(
    params: PublicJobSearchParams,
  ): Promise<CreateJobListingDto[]> {
    const base = process.env.JOBICY_API_URL;
    if (!base) {
      throw new ServiceUnavailableException('JOBICY_API_URL is not configured.');
    }

    const limit = Math.min(Math.max(params.limit || 10, 1), 25);
    const q = this.query(params);
    const url = new URL(base);
    url.searchParams.set('count', String(Math.max(limit * 3, 20)));
    if (q) url.searchParams.set('tag', q);

    const payload = await this.getJson<{ jobs?: JobicyJob[] }>(url);
    const items = Array.isArray(payload?.jobs) ? payload.jobs : [];
    const contract = this.contract(params);
    const results: CreateJobListingDto[] = [];

    for (const item of items) {
      if (results.length >= limit) break;
      if (!this.matchesQuery(item.jobTitle, `${item.companyName} ${(item.jobIndustry || []).join(' ')} ${item.jobExcerpt || ''}`, q)) {
        continue;
      }
      const itemContract = this.normalizeJobicyContract(item.jobType || []);
      if (contract !== 'ANY' && itemContract && itemContract !== contract) continue;
      if (!this.matchesRemotiveLocation(item.jobGeo || '', params)) continue;

      results.push({
        source: JobSourceDto.JOBICY,
        external_id: String(item.id),
        source_url: item.url,
        apply_url: item.url,
        title: this.clean(item.jobTitle),
        company_name: this.clean(item.companyName) || 'Unknown company',
        location: this.clean(item.jobGeo || '') || 'Remote',
        description: this.clean(item.jobExcerpt || '').slice(0, 500) || undefined,
        employment_type: itemContract || undefined,
        posted_at: item.pubDate ? new Date(item.pubDate).toISOString() : undefined,
      });
    }
    return results;
  }

  private async getJson<T>(url: URL): Promise<T> {
    const response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(15000),
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      throw new BadGatewayException(
        `Job source ${url.hostname} returned status ${response.status}.`,
      );
    }
    return (await response.json()) as T;
  }

  private query(params: PublicJobSearchParams): string {
    return [params.position, params.field].filter(Boolean).join(' ').trim().toLowerCase();
  }

  private contract(params: PublicJobSearchParams): string {
    return params.contractType && params.contractType !== 'ANY'
      ? params.contractType
      : 'ANY';
  }

  private matchesQuery(title: string, haystack: string, q: string): boolean {
    if (!q) return true;
    const terms = q.split(/\s+/).filter(Boolean);
    const text = `${title} ${haystack}`.toLowerCase();
    return terms.some((term) => text.includes(term));
  }

  private matchesLocation(location: string, params: PublicJobSearchParams): boolean {
    const needle = (params.location || '').trim().toLowerCase();
    if (!needle) return true;
    return location.toLowerCase().includes(needle);
  }

  private matchesRemotiveLocation(location: string, params: PublicJobSearchParams): boolean {
    const loc = location.toLowerCase();
    const needle = (params.location || '').trim().toLowerCase();
    if (needle && !loc.includes(needle)) return false;

    const country = (params.country || '').toLowerCase();
    if (!country) return true;
    if (loc.includes('worldwide') || loc.includes('anywhere')) return true;
    if (loc.includes('europe') && ['germany', 'ireland', 'united kingdom'].includes(country)) {
      return true;
    }

    const aliases: Record<string, string[]> = {
      'united states': ['united states', 'usa', 'u.s.', 'us '],
      'united kingdom': ['united kingdom', 'uk', 'great britain', 'england'],
      canada: ['canada'],
      india: ['india'],
      ireland: ['ireland'],
      germany: ['germany', 'deutschland'],
    };
    const terms = aliases[country] || [country];
    return terms.some((term) => loc.includes(term));
  }

  private normalizeArbeitnowContract(item: ArbeitnowJob): string | undefined {
    const values = [...(item.job_types || []), ...(item.tags || [])].join(' ').toLowerCase();
    if (/full[- ]?time/.test(values)) return 'FULLTIME';
    if (/part[- ]?time/.test(values)) return 'PARTTIME';
    if (/contract|freelance/.test(values)) return 'CONTRACT';
    if (/intern/.test(values)) return 'INTERNSHIP';
    return undefined;
  }

  private normalizeRemotiveContract(value?: string): string | undefined {
    const v = (value || '').toLowerCase();
    if (/full/.test(v)) return 'FULLTIME';
    if (/part/.test(v)) return 'PARTTIME';
    if (/contract|freelance/.test(v)) return 'CONTRACT';
    if (/intern/.test(v)) return 'INTERNSHIP';
    return undefined;
  }

  private normalizeJobicyContract(values: string[]): string | undefined {
    const v = values.join(' ').toLowerCase();
    if (/full/.test(v)) return 'FULLTIME';
    if (/part/.test(v)) return 'PARTTIME';
    if (/contract|freelance/.test(v)) return 'CONTRACT';
    if (/intern/.test(v)) return 'INTERNSHIP';
    return undefined;
  }

  private normalizeLocation(
    location: string | undefined,
    remote: boolean | undefined,
    country: string,
  ): string {
    const clean = this.clean(location || '');
    if (clean) return clean;
    if (remote) return `Remote, ${country}`;
    return country;
  }

  private dedupe(jobs: CreateJobListingDto[]): CreateJobListingDto[] {
    const seen = new Set<string>();
    return jobs.filter((job) => {
      const key = (job.source_url || `${job.source}:${job.external_id}`).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  private clean(input: string): string {
    return input
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
      .replace(/\s+/g, ' ')
      .trim();
  }
}
