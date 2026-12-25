import { BadGatewayException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type ResolvedJobDetails = {
  id: number;
  source: string;
  source_url: string;
  resolved_url: string;
  title: string;
  company_name: string;
  location?: string | null;
  employment_type?: string | null;
  description?: string | null;
  apply_url?: string | null;
  posted_at?: string | null;
};

type PageSnapshot = { url: string; finalUrl: string; html: string; text: string; links: string[] };

@Injectable()
export class JobDetailsResolverService {
  constructor(private readonly prisma: PrismaService) {}

  async resolve(jobId: number): Promise<ResolvedJobDetails> {
    const job = await this.prisma.jobListing.findUnique({ where: { id: jobId } });
    if (!job) throw new NotFoundException(`Job listing ${jobId} not found`);

    const sourceUrl = job.apply_url || job.source_url;
    const sourcePage = await this.fetchPageSafe(sourceUrl);

    // Collect candidate pages/links to help AI find the real posting.
    const sourceLinks = sourcePage ? this.extractLinks(sourcePage.html, sourcePage.finalUrl) : [];
    const companyLink = this.findCompanyWebsite(sourceLinks, sourceUrl, job.company_name);
    const careerLinks = this.findCareerLinks(sourceLinks, companyLink);

    const candidatePages: PageSnapshot[] = [];
    if (sourcePage) candidatePages.push(sourcePage);

    // Fetch company home/careers pages (bounded)
    const extraUrls = Array.from(new Set([companyLink, ...careerLinks].filter(Boolean) as string[])).slice(0, 3);
    for (const url of extraUrls) {
      const page = await this.fetchPageSafe(url);
      if (page) {
        candidatePages.push(page);
        // also grab careers links from company homepage
        if (url === companyLink) {
          const more = this.findCareerLinks(this.extractLinks(page.html, page.finalUrl), companyLink).slice(0, 2);
          for (const m of more) {
            if (!candidatePages.find((p) => p.finalUrl === m) && candidatePages.length < 5) {
              const p2 = await this.fetchPageSafe(m);
              if (p2) candidatePages.push(p2);
            }
          }
        }
      }
    }

    const knownLinks = Array.from(new Set([
      ...sourceLinks,
      ...candidatePages.flatMap((p) => p.links),
    ])).slice(0, 120);

    const ai = await this.resolveWithAi({
      source: job.source,
      source_url: job.source_url,
      apply_url: job.apply_url,
      fetched_url: sourcePage?.finalUrl || sourceUrl,
      title: job.title,
      company_name: job.company_name,
      location: job.location,
      employment_type: job.employment_type,
      description: job.description,
      pages: candidatePages.map((p) => ({
        url: p.finalUrl,
        text: p.text.slice(0, 8000),
      })),
      links: knownLinks,
    });

    const resolvedUrl =
      this.safeUrl(ai.actual_job_url) ||
      this.safeUrl(ai.apply_url) ||
      this.pickBestLink(knownLinks, job.title, job.company_name) ||
      this.safeUrl(job.apply_url) ||
      this.safeUrl(job.source_url) ||
      job.source_url;

    // If AI gave us a URL different from what we fetched, try fetching it for better details.
    let finalDetails = ai;
    const resolvedPage = candidatePages.find((p) => this.sameUrl(p.finalUrl, resolvedUrl));
    if (!resolvedPage && this.safeUrl(resolvedUrl) && resolvedUrl !== sourceUrl) {
      const page = await this.fetchPageSafe(resolvedUrl);
      if (page) {
        const details = await this.extractDetailsFromPage({
          url: page.finalUrl,
          text: page.text,
          title: job.title,
          company_name: job.company_name,
          location: job.location,
          employment_type: job.employment_type,
        });
        finalDetails = { ...finalDetails, ...details, actual_job_url: page.finalUrl };
      }
    }

    const resolved: ResolvedJobDetails = {
      id: job.id,
      source: job.source,
      source_url: job.source_url,
      resolved_url: this.safeUrl(finalDetails.actual_job_url) || resolvedUrl,
      title: this.pick(finalDetails.title, job.title),
      company_name: this.pick(finalDetails.company_name, job.company_name),
      location: this.pick(finalDetails.location, job.location) || null,
      employment_type: this.pick(finalDetails.employment_type, job.employment_type) || null,
      description: this.pick(finalDetails.description, job.description) || null,
      apply_url: this.safeUrl(finalDetails.actual_job_url) || resolvedUrl,
      posted_at: job.posted_at ? job.posted_at.toISOString() : null,
    };

    const existingPayload =
      job.raw_payload && typeof job.raw_payload === 'object' && !Array.isArray(job.raw_payload)
        ? (job.raw_payload as Record<string, unknown>)
        : { original_payload: job.raw_payload ?? null };

    await this.prisma.jobListing.update({
      where: { id: job.id },
      data: {
        apply_url: resolved.apply_url,
        official_apply_url: resolved.resolved_url,
        title: resolved.title,
        company_name: resolved.company_name,
        location: resolved.location ?? undefined,
        employment_type: resolved.employment_type ?? undefined,
        description: resolved.description ?? undefined,
        raw_payload: {
          ...existingPayload,
          resolved_details: {
            ...resolved,
            resolved_at: new Date().toISOString(),
            fetched_url: sourcePage?.finalUrl || sourceUrl,
          },
        } as any,
      },
    });

    return resolved;
  }

  private async fetchPageSafe(url: string): Promise<PageSnapshot | null> {
    const safe = this.safeUrl(url);
    if (!safe) return null;
    try {
      const response = await fetch(safe, {
        signal: AbortSignal.timeout(15000),
        redirect: 'follow',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
          'User-Agent': 'Mozilla/5.0 (compatible; SprintlyBot/1.0; +https://sprintly.local)',
        },
      });
      if (!response.ok) return null;
      const contentType = response.headers.get('content-type') || '';
      const body = await response.text();
      const html = contentType.includes('application/json')
        ? `<pre>${this.escapeHtml(body.slice(0, 20000))}</pre>`
        : body;
      const finalUrl = response.url || safe;
      const text = this.htmlToText(html).slice(0, 15000);
      const links = this.extractLinks(html, finalUrl).slice(0, 120);
      return { url: safe, finalUrl, html, text, links };
    } catch {
      return null;
    }
  }

  private findCompanyWebsite(links: string[], sourceUrl: string, companyName: string): string | null {
    const sourceHost = this.host(sourceUrl);
    const blocked = new Set([
      sourceHost,
      'remotive.com',
      'jobicy.com',
      'arbeitnow.com',
      'www.remotive.com',
      'www.jobicy.com',
      'www.arbeitnow.com',
      'linkedin.com',
      'www.linkedin.com',
      'twitter.com',
      'x.com',
      'facebook.com',
      'www.facebook.com',
      'instagram.com',
      'www.instagram.com',
      'youtube.com',
      'www.youtube.com',
      't.me',
      'discord.com',
      'github.com',
    ]);

    // Prefer links whose host looks like the company name
    const nameTokens = companyName.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    const scored = links
      .map((l) => {
        try {
          const u = new URL(l);
          const host = u.hostname.toLowerCase();
          if (blocked.has(host)) return null;
          if (!u.protocol.startsWith('http')) return null;
          let score = 0;
          for (const t of nameTokens) if (host.includes(t)) score += 3;
          // prefer root-ish pages
          if (u.pathname === '/' || u.pathname === '') score += 1;
          // de-prioritize ATS/job boards as "company website" but still allow later
          if (/greenhouse|lever|ashby|workday|myworkdayjobs|smartrecruiters/.test(host)) score -= 2;
          return { url: u.origin, score, host };
        } catch {
          return null;
        }
      })
      .filter(Boolean) as { url: string; score: number; host: string }[];

    scored.sort((a, b) => b.score - a.score);
    const best = scored.find((s) => s.score > 0);
    return best?.url || null;
  }

  private findCareerLinks(links: string[], companyLink: string | null): string[] {
    const companyHost = companyLink ? this.host(companyLink) : null;
    const out: string[] = [];
    for (const l of links) {
      try {
        const u = new URL(l);
        const host = u.hostname.toLowerCase();
        const path = (u.pathname || '').toLowerCase();
        const full = l.toLowerCase();
        const isAts = /greenhouse\.io|lever\.co|ashbyhq\.com|myworkdayjobs\.com|workdayjobs\.com|smartrecruiters\.com|jobs\./.test(host);
        const isCareerPath = /career|jobs|vacanc|opening|positions|join/.test(path) || /career|jobs|vacanc|opening|positions/.test(full);
        const isCompanyHost = companyHost ? host.includes(companyHost.replace(/^www\./, '')) || companyHost.includes(host.replace(/^www\./, '')) : false;
        if (isAts || (isCareerPath && (isCompanyHost || !companyHost))) {
          out.push(u.toString());
        }
      } catch {
        // ignore
      }
    }
    // Prefer ATS links and career paths
    out.sort((a, b) => {
      const sa = /greenhouse|lever|ashby|workday|smartrecruiters/.test(a) ? 2 : 0;
      const sb = /greenhouse|lever|ashby|workday|smartrecruiters/.test(b) ? 2 : 0;
      return sb - sa;
    });
    return Array.from(new Set(out)).slice(0, 6);
  }

  private pickBestLink(links: string[], title: string, companyName: string): string | null {
    const titleTokens = title.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    const companyTokens = companyName.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    const scored = links
      .map((l) => {
        const low = l.toLowerCase();
        if (!/^https?:\/\//.test(low)) return null;
        // avoid provider pages
        if (/remotive\.com\/remote-jobs|jobicy\.com\/jobs\/\d|arbeitnow\.com\/jobs/.test(low)) return null;
        let score = 0;
        if (/greenhouse\.io|lever\.co|ashbyhq\.com|myworkdayjobs\.com|smartrecruiters\.com/.test(low)) score += 4;
        for (const t of companyTokens) if (low.includes(t)) score += 2;
        let titleHits = 0;
        for (const t of titleTokens) if (low.includes(t)) titleHits++;
        score += Math.min(titleHits, 4);
        if (/\/jobs?\/\d+|\/job\/|\/careers?\//.test(low)) score += 1;
        return { url: l, score };
      })
      .filter(Boolean) as { url: string; score: number }[];
    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];
    return best && best.score >= 4 ? best.url : null;
  }

  private async resolveWithAi(input: {
    source: string;
    source_url: string;
    apply_url?: string | null;
    fetched_url: string;
    title: string;
    company_name: string;
    location?: string | null;
    employment_type?: string | null;
    description?: string | null;
    pages: { url: string; text: string }[];
    links: string[];
  }): Promise<any> {
    const system = [
      'You find the real/original job posting URL and extract job details.',
      'The user will give provider listing data and crawled page content/links.',
      'Your task: identify the actual company job posting page (e.g. Greenhouse/Lever/Ashby/Workday/company careers page) for this exact role.',
      'Use the company name + job title + links + page content. Prefer a direct job posting URL over a generic careers page.',
      'Return ONLY valid JSON with keys: actual_job_url, title, company_name, location, employment_type, description, confidence.',
      'actual_job_url must be the best direct URL to the real job posting/application page. If you can infer a likely ATS URL from evidence, use it. If not found, use the best available source URL.',
      'description should be clean readable plain text from the real job page/content when available.',
      'If unknown use null.',
    ].join(' ');

    return this.chatJson(system, JSON.stringify({
      source: input.source,
      source_url: input.source_url,
      apply_url: input.apply_url,
      fetched_url: input.fetched_url,
      job_title: input.title,
      company_name: input.company_name,
      location: input.location,
      employment_type: input.employment_type,
      known_description: (input.description || '').slice(0, 2000),
      crawled_pages: input.pages,
      candidate_links: input.links.slice(0, 120),
    }));
  }

  private async extractDetailsFromPage(input: {
    url: string;
    text: string;
    title: string;
    company_name: string;
    location?: string | null;
    employment_type?: string | null;
  }): Promise<any> {
    const system = [
      'Extract job posting details from the given job page text.',
      'Return ONLY valid JSON with keys: actual_job_url, title, company_name, location, employment_type, description.',
      'description should be clean readable plain text (responsibilities/requirements/benefits) under 1200 words.',
      'Use null for unknown fields.',
    ].join(' ');
    return this.chatJson(system, JSON.stringify(input));
  }

  private async chatJson(system: string, user: string): Promise<any> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new BadGatewayException('OPENAI_API_KEY is not configured.');
    }
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new BadGatewayException(
        `AI resolver failed (status ${response.status}). ${errText.slice(0, 200)}`.trim(),
      );
    }

    const data = (await response.json()) as any;
    const content = data?.choices?.[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      throw new BadGatewayException('AI resolver returned an empty response.');
    }

    try {
      return JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
      throw new BadGatewayException('AI resolver returned invalid JSON.');
    }
  }

  private extractLinks(html: string, baseUrl: string): string[] {
    const links: string[] = [];
    const hrefRe = /href\s*=\s*["']([^"']+)["']/gi;
    let m: RegExpExecArray | null;
    while ((m = hrefRe.exec(html)) !== null) {
      const raw = (m[1] || '').trim();
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('javascript:')) continue;
      try {
        const abs = new URL(raw, baseUrl).toString();
        if (abs.startsWith('http://') || abs.startsWith('https://')) links.push(abs);
      } catch {
        // ignore
      }
    }
    return Array.from(new Set(links));
  }

  private htmlToText(html: string): string {
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|h1|h2|h3|h4|h5|h6|section|article|tr)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }

  private pick(value: unknown, fallback?: string | null): string {
    if (typeof value === 'string') {
      const cleaned = value.trim();
      if (cleaned) return cleaned;
    }
    return (fallback || '').trim();
  }

  private safeUrl(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const v = value.trim();
    if (!v) return null;
    try {
      const u = new URL(v);
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
      return null;
    } catch {
      return null;
    }
  }

  private sameUrl(a: string, b: string): boolean {
    try {
      const ua = new URL(a);
      const ub = new URL(b);
      ua.hash = '';
      ub.hash = '';
      return ua.toString().replace(/\/$/, '') === ub.toString().replace(/\/$/, '');
    } catch {
      return a === b;
    }
  }

  private host(url: string): string {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return '';
    }
  }

  private escapeHtml(input: string): string {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
