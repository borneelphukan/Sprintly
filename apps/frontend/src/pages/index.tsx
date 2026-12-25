import DefaultLayout from "@/layout/DefaultLayout";
import Head from "next/head";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Footer from "@/components/layout/Footer";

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
      </DefaultLayout>
    </>
  );
}
