import React from "react";
import Link from "next/link";
import DefaultLayout from "@/layout/DefaultLayout";

const steps = [
  {
    title: "Upload your base documents",
    desc: "Add your draft CV and cover letter once. These become the foundation for every application.",
  },
  {
    title: "Set your job preferences",
    desc: "Tell us the roles, locations, and job types you want so we can find the right matches.",
  },
  {
    title: "Review and apply",
    desc: "We tailor your documents for each role and take you to the company’s official application portal.",
  },
];

const OnboardingPage = () => {
  return (
    <DefaultLayout>
      <div className="p-6 md:p-10">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <p className="text-sm font-semibold text-brand mb-2">Get started</p>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Set up your application workspace</h1>
            <p className="text-gray-600 mt-2 max-w-2xl">
              A quick setup is all it takes. Once your documents are in place, Sprintly can help you apply faster.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-400 overflow-hidden">
            <div className="divide-y divide-gray-400/40">
              {steps.map((s, i) => (
                <div key={s.title} className="p-6 flex gap-4">
                  <div className="w-9 h-9 rounded-xl bg-brand-soft text-brand flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{s.title}</p>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-6 py-5 bg-gray-50 border-t border-gray-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-sm text-dark">You can update your documents and profile anytime.</p>
              <Link
                href="/dashboard/settings"
                className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm"
              >
                Continue to settings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default OnboardingPage;
