import React, { useEffect, useState } from "react";
import DefaultLayout from "@/layout/DefaultLayout";
import Head from "next/head";
import axiosInstance from "@/utils/axiosInstance";
import { Icon } from "@sprintly/ui";

type Application = {
  id: number;
  status: string;
  created_at: string;
  updated_at: string;
  job_listing?: {
    id: number;
    title: string;
    company_name: string;
    location?: string | null;
    source?: string;
    official_apply_url?: string | null;
    apply_url?: string | null;
    source_url?: string;
  };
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

const label = (s: string) => s ? s.charAt(0) + s.slice(1).toLowerCase() : s;

const ApplicationsPage = () => {
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get("/applications");
        setApps(res.data || []);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load applications.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <>
      <Head>
        <title>Applications | Sprintly</title>
      </Head>
      <DefaultLayout>
        <div className="p-6 md:p-10">
          <div className="max-w-5xl mx-auto space-y-6">
            <header>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">Applications</h1>
              <p className="text-dark mt-1">Track the roles you’ve saved, tailored, and applied to.</p>
            </header>

            <div className="bg-white rounded-2xl border border-gray-400 overflow-hidden">
              {loading ? (
                <div className="px-6 py-14 text-center text-dark flex items-center justify-center gap-3">
                  <span className="w-5 h-5 rounded-full border-2 border-gray-400 border-t-brand animate-spin" />
                  Loading applications...
                </div>
              ) : error ? (
                <div className="px-6 py-10 text-center text-red-600">{error}</div>
              ) : apps.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-light flex items-center justify-center mx-auto mb-4 text-dark">
                    <Icon type="description" size="md" />
                  </div>
                  <p className="text-gray-900 font-medium">No applications yet</p>
                  <p className="text-sm text-dark mt-1 max-w-sm mx-auto">
                    When you tailor a job and go to the company portal, it will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-400/40">
                  {apps.map((a) => {
                    const job = a.job_listing;
                    const link = job?.official_apply_url || job?.apply_url || job?.source_url;
                    return (
                      <div key={a.id} className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start gap-4 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-brand-soft flex items-center justify-center text-brand font-semibold text-sm flex-shrink-0 mt-0.5">
                            {(job?.company_name || "C").charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">{job?.title || "Job"}</p>
                            <p className="text-sm text-dark truncate">
                              {job?.company_name || "Company"}{job?.location ? ` · ${job.location}` : ""}
                            </p>
                            <div className="mt-2 flex items-center gap-3">
                              <span className={`inline-flex text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[a.status] || "bg-gray-100 text-gray-700"}`}>
                                {label(a.status)}
                              </span>
                              {job?.source && <span className="text-xs text-dark">{job.source}</span>}
                            </div>
                          </div>
                        </div>
                        {link && (
                          <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-lg border border-gray-400 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors self-start sm:self-auto whitespace-nowrap">
                            Open portal
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </DefaultLayout>
    </>
  );
};

export default ApplicationsPage;
