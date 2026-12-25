import DefaultLayout from "@/layout/DefaultLayout";
import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import Footer from "@/components/layout/Footer";
import { formatJobDescriptionHtml, stripHtml } from "@/utils/formatJobDescription";

type PublicJob = {
  id: number;
  source: string;
  title: string;
  company_name: string;
  location?: string | null;
  employment_type?: string | null;
  description?: string | null;
  posted_at?: string | null;
  source_url: string;
  apply_url?: string | null;
};

type ResolvedJobDetails = {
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

const sourceLabel = (source: string) =>
  source ? source.charAt(0) + source.slice(1).toLowerCase() : "Source";

const formatPostedAt = (date?: string | null) => {
  if (!date) return null;
  const posted = new Date(date);
  if (Number.isNaN(posted.getTime())) return null;
  const diffMs = Date.now() - posted.getTime();
  const minutes = Math.floor(diffMs / 60_000);
  const hours = Math.floor(diffMs / 3_600_000);
  const days = Math.floor(diffMs / 86_400_000);

  if (diffMs < 0) return "Just now";
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  return posted.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const features = [
  {
    title: "Find matching jobs",
    desc: "We surface relevant roles from public job boards based on your country and preferences.",
    icon: "🔎",
  },
  {
    title: "Tailored CV & cover letter",
    desc: "Your base documents are adapted for each role so every application feels intentional.",
    icon: "✨",
  },
  {
    title: "Apply on the official site",
    desc: "We hand you off to the company’s real application portal so you apply with confidence.",
    icon: "↗",
  },
];

const steps = [
  { n: "01", title: "Upload once", desc: "Add your draft CV and cover letter." },
  { n: "02", title: "Get matches", desc: "We fetch roles that fit what you want." },
  { n: "03", title: "Apply faster", desc: "Tailor documents and jump to the portal." },
];

export default function Home() {
  const { isLoggedIn, isLoadingAuth } = useAuth();
  const getStartedLink = isLoggedIn ? "/dashboard/home" : "/auth/register";
  const [jobs, setJobs] = useState<PublicJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const JOBS_PER_PAGE = 10;
  const [jobsPage, setJobsPage] = useState(1);
  const [selectedJob, setSelectedJob] = useState<PublicJob | null>(null);
  const [resolvedJob, setResolvedJob] = useState<ResolvedJobDetails | null>(null);
  const [resolvingJob, setResolvingJob] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedJob) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedJob(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedJob]);

  useEffect(() => {
    const loadDetails = async () => {
      if (!selectedJob) {
        setResolvedJob(null);
        setResolveError(null);
        return;
      }
      setResolvingJob(true);
      setResolveError(null);
      setResolvedJob(null);
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        const res = await fetch(`${base}/public/jobs/${selectedJob.id}/details`);
        if (!res.ok) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.message || "Could not load the full job page details.");
        }
        const data = await res.json();
        setResolvedJob(data || null);
      } catch (error) {
        setResolveError((error as Error)?.message || "Could not load the full job page details.");
      } finally {
        setResolvingJob(false);
      }
    };
    loadDetails();
  }, [selectedJob]);

  useEffect(() => {
    const load = async () => {
      try {
        const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
        const res = await fetch(`${base}/public/jobs?limit=50`);
        if (!res.ok) return;
        const data = await res.json();
        setJobs(Array.isArray(data) ? data : []);
      } catch {
        // silently ignore - landing page should still render
      } finally {
        setJobsLoading(false);
      }
    };
    load();
  }, []);

  const totalJobPages = Math.max(1, Math.ceil(jobs.length / JOBS_PER_PAGE));
  const safeJobsPage = Math.min(jobsPage, totalJobPages);
  const pagedJobs = jobs.slice((safeJobsPage - 1) * JOBS_PER_PAGE, safeJobsPage * JOBS_PER_PAGE);

  return (
    <>
      <Head>
        <title>Sprintly | Apply smarter to jobs</title>
        <meta
          name="description"
          content="Upload your CV and cover letter once. Sprintly finds matching jobs, tailors your documents, and takes you to the official application portal."
        />
      </Head>

      <DefaultLayout noSidebar>
        <main className="bg-[#f7f8fb]">
          {/* Hero */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-soft blur-3xl opacity-80" />
              <div className="absolute top-40 -left-24 w-80 h-80 rounded-full bg-indigo-400/60 blur-3xl" />
            </div>
            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 md:pt-28 md:pb-24">
              <div className="max-w-3xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-gray-400 bg-white px-3 py-1 text-xs font-medium text-gray-600 mb-6 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-200" />
                  Your job applications, on autopilot
                </div>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.1]">
                  Apply to the right jobs,
                  <span className="text-brand"> with less work</span>
                </h1>
                <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                  Upload your CV and cover letter once. Sprintly finds matching roles, tailors your
                  documents with AI, and sends you to the company&apos;s official application portal.
                </p>
                <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href={getStartedLink}
                    aria-disabled={isLoadingAuth}
                    onClick={(e) => { if (isLoadingAuth) e.preventDefault(); }}
                    className={`inline-flex items-center justify-center rounded-xl bg-brand px-7 py-3.5 text-base font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm ${
                      isLoadingAuth ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    Get started for free
                  </Link>
                  <a href="#features" className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-7 py-3.5 text-base font-semibold text-gray-800 hover:bg-gray-50 transition-colors">
                    See how it works
                  </a>
                </div>
                <p className="mt-5 text-sm text-dark">No credit card required · You stay in control of every application</p>
              </div>

              {/* Product preview card */}
              <div className="mt-14 max-w-4xl mx-auto">
                <div className="rounded-2xl border border-gray-400 bg-white shadow-[0_8px_30px_rgba(19,19,23,0.06)] overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-400 bg-gray-50">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-200" />
                    <span className="w-2.5 h-2.5 rounded-full bg-green-200" />
                    <span className="ml-3 text-xs text-dark">Your application workspace</span>
                  </div>
                  <div className="p-6 md:p-8 grid md:grid-cols-3 gap-4">
                    <div className="md:col-span-2 space-y-3">
                      <p className="text-xs font-semibold tracking-wider text-dark uppercase">Matched for you</p>
                      {[
                        { role: "Frontend Engineer", company: "Acme GmbH · Berlin", tag: "Good match" },
                        { role: "Product Designer", company: "Nexa · Remote (EU)", tag: "New" },
                      ].map((j) => (
                        <div key={j.role} className="flex items-center justify-between gap-4 rounded-xl border border-gray-400 p-4 hover:border-brand/30 hover:bg-brand-soft/30 transition-colors">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-brand-soft flex items-center justify-center text-brand font-semibold text-sm">
                              {j.company.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900 text-sm">{j.role}</p>
                              <p className="text-xs text-dark mt-0.5">{j.company}</p>
                            </div>
                          </div>
                          <span className="hidden sm:inline-flex text-xs font-medium text-brand bg-brand-soft px-2.5 py-1 rounded-full whitespace-nowrap">{j.tag}</span>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-gray-400 bg-gray-50 p-5 flex flex-col justify-between">
                      <div>
                        <p className="text-xs font-semibold tracking-wider text-dark uppercase mb-3">Ready to apply</p>
                        <p className="text-sm font-medium text-gray-800">CV &amp; cover letter uploaded</p>
                        <p className="text-xs text-dark mt-1">We’ll tailor them for each role.</p>
                      </div>
                      <div className="mt-6">
                        <div className="h-2 w-full bg-gray-400/60 rounded-full overflow-hidden">
                          <div className="h-full w-2/3 bg-brand rounded-full" />
                        </div>
                        <p className="text-xs text-dark mt-2">Profile 2 of 3 steps complete</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Features */}
          <section id="features" className="py-20 px-4 sm:px-6 bg-white border-y border-gray-400">
            <div className="max-w-6xl mx-auto">
              <div className="max-w-2xl mx-auto text-center mb-14">
                <p className="text-sm font-semibold text-brand mb-3">How it helps</p>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                  Everything you need to apply, in one place
                </h2>
                <p className="mt-4 text-gray-600 text-lg">
                  Stop rewriting the same documents. Focus on the roles that actually fit.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {features.map((f) => (
                  <div key={f.title} className="rounded-2xl border border-gray-400 bg-[#fbfcfe] p-7 hover:shadow-[0_8px_24px_rgba(19,19,23,0.05)] transition-shadow">
                    <div className="w-11 h-11 rounded-xl bg-brand-soft flex items-center justify-center text-lg mb-5">{f.icon}</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{f.title}</h3>
                    <p className="text-gray-600 leading-relaxed text-sm">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Steps */}
          <section className="py-20 px-4 sm:px-6">
            <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-sm font-semibold text-brand mb-3">Simple flow</p>
                <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight mb-4">
                  From upload to application in minutes
                </h2>
                <p className="text-gray-600 text-lg leading-relaxed">
                  You bring the experience. Sprintly handles the busywork of finding roles and tailoring your documents for each one.
                </p>
              </div>
              <div className="space-y-5">
                {steps.map((s) => (
                  <div key={s.n} className="flex gap-4 p-5 rounded-2xl bg-white border border-gray-400">
                    <span className="text-sm font-bold text-brand bg-brand-soft w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0">{s.n}</span>
                    <div>
                      <p className="font-semibold text-gray-900">{s.title}</p>
                      <p className="text-sm text-gray-600 mt-1">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Live jobs */}
          <section className="py-20 px-4 sm:px-6 bg-white border-y border-gray-400">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
                <div>
                  <p className="text-sm font-semibold text-brand mb-3">Live opportunities</p>
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">
                    Latest job openings
                  </h2>
                  <p className="mt-4 text-gray-600 text-lg max-w-2xl">
                    Real postings fetched from sources like Arbeitnow, Remotive, and Jobicy. Sign in to tailor your CV and apply.
                  </p>
                </div>
                <Link
                  href={getStartedLink}
                  className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors self-start whitespace-nowrap"
                >
                  See all in app
                </Link>
              </div>

              {jobsLoading ? (
                <div className="rounded-2xl border border-gray-400 bg-[#fbfcfe] p-10 text-center text-sm text-dark">
                  Loading latest jobs...
                </div>
              ) : jobs.length === 0 ? (
                <div className="rounded-2xl border border-gray-400 bg-[#fbfcfe] p-10 text-center">
                  <p className="text-gray-900 font-medium">No jobs loaded yet</p>
                  <p className="text-sm text-dark mt-1">Jobs fetched by the platform will appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pagedJobs.map((job) => {
                    const posted = formatPostedAt(job.posted_at);
                    return (
                      <div
                        key={job.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedJob(job)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedJob(job);
                          }
                        }}
                        className="block rounded-2xl border border-gray-400 bg-[#fbfcfe] p-5 hover:shadow-[0_8px_24px_rgba(19,19,23,0.05)] hover:border-brand/30 transition-all cursor-pointer text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{job.title}</p>
                            <p className="text-sm text-gray-600 mt-1 truncate">{job.company_name}</p>
                          </div>
                          <span className="inline-flex text-xs font-medium text-brand bg-brand-soft px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0">
                            {sourceLabel(job.source)}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-dark">
                          {job.location && <span>{job.location}</span>}
                          {job.employment_type && <span>{job.employment_type}</span>}
                          {posted && <span>{posted}</span>}
                        </div>
                        {job.description && (
                          <p className="mt-3 text-sm text-gray-600 line-clamp-2">{stripHtml(job.description)}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              {!jobsLoading && jobs.length > JOBS_PER_PAGE && (
                <div className="mt-6 flex items-center justify-between gap-3">
                  <p className="text-sm text-dark">
                    Showing {(safeJobsPage - 1) * JOBS_PER_PAGE + 1}-
                    {Math.min(safeJobsPage * JOBS_PER_PAGE, jobs.length)} of {jobs.length}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setJobsPage((p) => Math.max(1, p - 1))}
                      disabled={safeJobsPage === 1}
                      className="px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-dark min-w-[72px] text-center">
                      Page {safeJobsPage} / {totalJobPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setJobsPage((p) => Math.min(totalJobPages, p + 1))}
                      disabled={safeJobsPage === totalJobPages}
                      className="px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* CTA */}
          <section className="px-4 sm:px-6 pb-20">
            <div className="max-w-6xl mx-auto rounded-3xl bg-gray-900 px-8 py-14 md:px-14 text-center md:text-left md:flex items-center justify-between gap-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">Ready to apply smarter?</h2>
                <p className="mt-3 text-dark max-w-xl">Create your profile, upload your documents once, and let Sprintly do the heavy lifting.</p>
              </div>
              <Link
                href={getStartedLink}
                className="mt-8 md:mt-0 inline-flex items-center justify-center rounded-xl bg-white px-7 py-3.5 text-base font-semibold text-gray-900 hover:bg-gray-100 transition-colors flex-shrink-0"
              >
                Get started free
              </Link>
            </div>
          </section>
        </main>
        <Footer />

        {selectedJob && (() => {
          const display = resolvedJob || selectedJob;
          const href = resolvedJob?.resolved_url || resolvedJob?.apply_url || selectedJob.apply_url || selectedJob.source_url;
          const posted = formatPostedAt(display.posted_at);
          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
              onClick={() => setSelectedJob(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Job details"
            >
              <div
                className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white border border-gray-400 shadow-xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-6 py-5 border-b border-gray-400 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="inline-flex text-[11px] font-medium text-brand bg-brand-soft px-2 py-0.5 rounded-full">
                        {sourceLabel(selectedJob.source)}
                      </span>
                      {display.employment_type && (
                        <span className="inline-flex text-[11px] font-medium text-dark bg-light px-2 py-0.5 rounded-full">
                          {display.employment_type}
                        </span>
                      )}
                      {resolvingJob && (
                        <span className="inline-flex text-[11px] font-medium text-dark bg-light px-2 py-0.5 rounded-full">
                          Loading full job page...
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900">{display.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{display.company_name}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dark mt-2">
                      {display.location && <span>{display.location}</span>}
                      {posted && <span>Posted {posted}</span>}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="shrink-0 rounded-lg p-2 text-dark hover:bg-gray-100 hover:text-gray-900"
                    aria-label="Close"
                  >
                    ✕
                  </button>
                </div>
                <div className="px-6 py-5 space-y-4">
                  {resolveError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                      {resolveError}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-2">Job description</p>
                    {display.description ? (
                      <div
                        className="text-sm text-gray-600 leading-relaxed [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_li]:mb-1 [&_h1]:text-lg [&_h1]:font-semibold [&_h1]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:mb-2 [&_h3]:font-semibold [&_h3]:mb-1 [&_strong]:font-semibold [&_a]:text-brand [&_a]:underline [&_br]:leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: formatJobDescriptionHtml(display.description) }}
                      />
                    ) : (
                      <p className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                        {resolvingJob ? "Loading job details..." : "No description available for this posting."}
                      </p>
                    )}
                  </div>
                  {resolvedJob?.resolved_url && resolvedJob.resolved_url !== selectedJob.source_url && (
                    <p className="text-xs text-dark break-all">
                      Actual job page: <span className="text-gray-700">{resolvedJob.resolved_url}</span>
                    </p>
                  )}
                </div>
                <div className="px-6 py-4 border-t border-gray-400 flex flex-col sm:flex-row gap-3 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedJob(null)}
                    className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
                  >
                    {resolvedJob ? "Open actual job page" : `View on ${sourceLabel(selectedJob.source)}`}
                  </a>
                </div>
              </div>
            </div>
          );
        })()}
      </DefaultLayout>
    </>
  );
}
