import React, { useState, useEffect } from "react";
import DefaultLayout from "@/layout/DefaultLayout";
import axiosInstance from "@/utils/axiosInstance";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Button, Icon, Input, Select } from "@sprintly/ui";

type Application = {
  id: number;
  status: string;
  job_listing?: { title: string; company_name: string };
};

type Job = {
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

const statusStyles: Record<string, string> = {
  SAVED: "bg-gray-100 text-gray-700",
  TAILORED: "bg-blue-400 text-blue-100",
  REDIRECTED: "bg-indigo-400 text-indigo-100",
  APPLIED: "bg-green-300 text-green-100",
  INTERVIEW: "bg-yellow-300 text-yellow-100",
  REJECTED: "bg-red-300 text-red-100",
  OFFER: "bg-green-200 text-white",
};

const COUNTRIES = [
  "India",
  "Germany",
  "Canada",
  "Ireland",
  "United States",
  "United Kingdom",
];

const countryValues = COUNTRIES.map((country) => ({
  label: country,
  value: country,
}));

const contractOptions = [
  { label: "Any contract type", value: "ANY" },
  { label: "Full-time", value: "FULLTIME" },
  { label: "Part-time", value: "PARTTIME" },
  { label: "Permanent", value: "PERMANENT" },
  { label: "Contract", value: "CONTRACT" },
];

const contractLabels: Record<string, string> = {
  FULLTIME: "Full-time",
  PARTTIME: "Part-time",
  PERMANENT: "Permanent",
  CONTRACT: "Contract",
};

const formatPostedAt = (date?: string | null) => {
  if (!date) return null;
  const posted = new Date(date);
  if (Number.isNaN(posted.getTime())) return null;
  const days = Math.floor((Date.now() - posted.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  return posted.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const DashboardHome = () => {
  const [firstName, setFirstName] = useState("there");
  const [apps, setApps] = useState<Application[]>([]);
  const [hasCv, setHasCv] = useState(false);
  const [hasCl, setHasCl] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [fetchingJobs, setFetchingJobs] = useState(false);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [field, setField] = useState("");
  const [position, setPosition] = useState("");
  const [contractType, setContractType] = useState("ANY");
  const [location, setLocation] = useState("");
  const [country, setCountry] = useState("");
  const { user: authUser, isLoadingAuth } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      if (isLoadingAuth || !authUser) return;
      try {
        const [meRes, appsRes, jobsRes] = await Promise.all([
          axiosInstance.get(`/candidates/me`),
          axiosInstance.get(`/applications`),
          axiosInstance.get(`/jobs`, { params: { limit: 15 } }),
        ]);
        if (meRes.data?.first_name) setFirstName(meRes.data.first_name);
        setHasCv(!!meRes.data?.cv);
        setHasCl(!!meRes.data?.cover_letter);
        setApps((appsRes.data || []).slice(0, 5));
        setJobs(jobsRes.data || []);
        if (meRes.data?.country && COUNTRIES.includes(meRes.data.country)) {
          setCountry(meRes.data.country);
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setJobsLoading(false);
      }
    };
    fetchData();
  }, [authUser, isLoadingAuth]);

  const onFetchJobs = async (e: React.FormEvent) => {
    e.preventDefault();
    setFetchingJobs(true);
    setJobsError(null);
    try {
      const res = await axiosInstance.post(`/jobs/fetch`, {
        field: field.trim() || undefined,
        position: position.trim() || undefined,
        contractType,
        location: location.trim() || undefined,
        country: country || undefined,
        limit: 10,
      });
      setJobs(res.data?.jobs || []);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message;
      setJobsError(
        message || "Could not fetch job postings right now. Please try again.",
      );
    } finally {
      setFetchingJobs(false);
    }
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const ready = hasCv && hasCl;
  const stepsDone = [hasCv, hasCl].filter(Boolean).length;

  return (
    <DefaultLayout>
      <div className="p-6 md:p-10">
        <div className="max-w-5xl mx-auto space-y-8">
          <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm text-dark mb-1">
                {new Date().toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                {getGreeting()}, {firstName}
              </h1>
              <p className="text-gray-600 mt-2">
                {ready
                  ? "Your documents are ready. Find a role and apply with a tailored application."
                  : "Finish your setup so Sprintly can tailor applications for you."}
              </p>
            </div>
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm self-start"
            >
              {ready ? "Manage documents" : "Complete setup"}
            </Link>
          </header>

          {/* Setup / status cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-gray-400 p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">Base CV</p>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${hasCv ? "bg-green-300 text-green-100" : "bg-yellow-300 text-yellow-100"}`}
                >
                  {hasCv ? "Uploaded" : "Missing"}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {hasCv ? "Ready" : "Needed"}
              </p>
              <p className="text-sm text-dark mt-1">
                {hasCv
                  ? "Used as the base for tailoring."
                  : "Upload your draft CV in Profile."}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-400 p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">
                  Cover letter
                </p>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${hasCl ? "bg-green-300 text-green-100" : "bg-yellow-300 text-yellow-100"}`}
                >
                  {hasCl ? "Uploaded" : "Missing"}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {hasCl ? "Ready" : "Needed"}
              </p>
              <p className="text-sm text-dark mt-1">
                {hasCl
                  ? "Tailored per job automatically."
                  : "Upload your draft cover letter."}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-400 p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-gray-600">
                  Setup progress
                </p>
                <span className="text-xs font-medium text-dark">
                  {stepsDone}/2
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {ready ? "All set" : "In progress"}
              </p>
              <div className="mt-3 h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand rounded-full transition-all"
                  style={{ width: `${(stepsDone / 2) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {!ready && (
            <div className="rounded-2xl border border-brand/20 bg-brand-soft/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900">
                  Upload your base documents
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Add your CV and cover letter once. We’ll use them to generate
                  tailored applications for each job.
                </p>
              </div>
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center justify-center rounded-lg bg-white border border-gray-400 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors whitespace-nowrap"
              >
                Go to Profile
              </Link>
            </div>
          )}

          {/* Recent applications */}
          <section className="bg-white rounded-2xl border border-gray-400 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-400 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Recent applications
                </h2>
                <p className="text-sm text-dark mt-0.5">
                  Track where you’ve applied and what’s next.
                </p>
              </div>
              <Link
                href="/dashboard/applications"
                className="text-sm font-medium text-brand hover:text-brand-dark"
              >
                View all
              </Link>
            </div>

            {apps.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <div className="w-12 h-12 rounded-2xl bg-light flex items-center justify-center mx-auto mb-4 text-dark">
                  <Icon type="description" size="md" />
                </div>
                <p className="text-gray-900 font-medium">No applications yet</p>
                <p className="text-sm text-dark mt-1 max-w-sm mx-auto">
                  When you tailor a job and head to the company portal, your
                  applications will show up here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-400/40">
                {apps.map((a) => (
                  <div
                    key={a.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center text-brand font-semibold text-sm flex-shrink-0">
                        {(a.job_listing?.company_name || "C").charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {a.job_listing?.title || "Job"}
                        </p>
                        <p className="text-sm text-dark truncate">
                          {a.job_listing?.company_name || "Company"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${statusStyles[a.status] || "bg-gray-100 text-gray-700"}`}
                    >
                      {a.status.charAt(0) + a.status.slice(1).toLowerCase()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Active job postings */}
          <section className="bg-white rounded-2xl border border-gray-400 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Active job postings
                </h2>
                <p className="text-sm text-dark mt-0.5">
                  Enter your job field, contract type and position to fetch live
                  postings from Arbeitnow, Remotive and Jobicy.
                </p>
              </div>
              {country && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-dark bg-light rounded-full px-3 py-1 self-start">
                  <Icon type="location_on" size="xs" />
                  {country}
                </span>
              )}
            </div>

            <form
              onSubmit={onFetchJobs}
              className="px-6 py-5 border-b border-gray-400 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  id="job-field"
                  label="Job field"
                  value={field}
                  onChange={(e) => setField(e.target.value)}
                  placeholder="e.g. IT Jobs, Marketing"
                  disabled={fetchingJobs}
                />
                <Input
                  id="position"
                  label="Position"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="e.g. Frontend Engineer"
                  disabled={fetchingJobs}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  id="contract-type"
                  label="Contract type"
                  value={contractType}
                  onValueChange={setContractType}
                  values={contractOptions}
                  disabled={fetchingJobs}
                />
                <Select
                  id="country"
                  label="Country"
                  value={country || undefined}
                  onValueChange={setCountry}
                  values={countryValues}
                  triggerPlaceholder="Select a country"
                  disabled={fetchingJobs}
                />
              </div>
              <Input
                id="job-location"
                label="City or region (optional)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Berlin, London"
                disabled={fetchingJobs}
              />
              {jobsError && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {jobsError}
                </div>
              )}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  label={fetchingJobs ? "Fetching jobs..." : "Fetch jobs"}
                  disabled={fetchingJobs || (!field.trim() && !position.trim())}
                />
              </div>
            </form>

            {jobsLoading || fetchingJobs ? (
              <div className="px-6 py-12 text-center text-sm text-dark">
                {fetchingJobs ? "Fetching active job postings..." : "Loading jobs..."}
              </div>
            ) : jobs.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <div className="w-12 h-12 rounded-2xl bg-light flex items-center justify-center mx-auto mb-4 text-dark">
                  <Icon type="work" size="md" />
                </div>
                <p className="text-gray-900 font-medium">
                  No job postings yet
                </p>
                <p className="text-sm text-dark mt-1 max-w-sm mx-auto">
                  Enter your job field, contract type and position above to
                  fetch active postings.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-400/40">
                {jobs.map((job) => {
                  const posted = formatPostedAt(job.posted_at);
                  const href = job.apply_url || job.source_url;
                  return (
                    <div
                      key={job.id}
                      className="px-6 py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-gray-900 hover:text-brand"
                        >
                          {job.title}
                        </a>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-dark">
                          <span>{job.company_name}</span>
                          {job.location && (
                            <span className="inline-flex items-center gap-1">
                              <Icon type="location_on" size="xs" />
                              {job.location}
                            </span>
                          )}
                          {posted && <span>{posted}</span>}
                        </div>
                        {job.employment_type && (
                          <span className="inline-block text-xs font-medium text-dark bg-light rounded-full px-2.5 py-0.5">
                            {contractLabels[job.employment_type] ||
                              job.employment_type}
                          </span>
                        )}
                        {job.description && (
                          <p className="text-sm text-dark line-clamp-2 pt-1">
                            {job.description}
                          </p>
                        )}
                      </div>
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:text-brand-dark whitespace-nowrap self-start"
                      >
                        View on {job.source.charAt(0) + job.source.slice(1).toLowerCase()}
                        <Icon type="open_in_new" size="xs" />
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default DashboardHome;
