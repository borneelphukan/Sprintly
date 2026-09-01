import DefaultLayout from "@/layout/DefaultLayout";
import Head from "next/head";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import Footer from "@/components/layout/Footer";

export default function Home() {
  const { isLoggedIn, isLoadingAuth } = useAuth();
  const getStartedLink = isLoggedIn ? "/talent/home" : "/auth/register";
  return (
    <>
      <Head>
        <title>
          Sprintly | Find your dream job faster
        </title>
        <meta
          name="description"
          content="Find the best jobs for you. Apply, track, and land your dream job with Sprintly."
        />
      </Head>

      <DefaultLayout noSidebar>
        <main>
          <section className=" py-20 md:py-32 px-6 text-center">
            <div className="flex flex-col ">
              <h1 className="text-4xl md:text-5xl max-w-4xl mx-auto font-extrabold text-black mb-6 leading-tight">
                Land your dream job from anywhere in the world
              </h1>
              <p className="text-lg md:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                Apply, interview, and find the best job for you and grow your
                confidence — one great job at a time.
              </p>
            </div>

            <Link
              href={getStartedLink}
              aria-disabled={isLoadingAuth}
              onClick={(e) => {
                if (isLoadingAuth) e.preventDefault();
              }}
              className={`inline-block bg-indigo-200 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-100 transition text-base md:text-lg ${
                isLoadingAuth ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              Start applying for free
            </Link>
          </section>

          {/* Feature Highlights Section */}
          <section className="py-16 md:py-24 px-6 bg-gray-50">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 text-center mb-16">
                Everything you need to land your next role
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    Discover opportunities
                  </h3>
                  <p className="text-gray-600">
                    Browse thousands of job openings matching your skills and preferences.
                  </p>
                </div>
                {/* Feature 2 */}
                <div className="p-6">
                  {/* Placeholder for Icon */}

                  <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    Track applications
                  </h3>
                  <p className="text-gray-600">
                    Keep track of all your applications and interviews in one centralized dashboard.
                  </p>
                </div>
                {/* Feature 3 */}
                <div className="p-6">
                  <div className="text-blue-600 mb-4 text-4xl flex justify-center"></div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-3">
                    Get hired faster
                  </h3>
                  <p className="text-gray-600">
                    Stand out to employers with a professional profile and get hired.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="py-20 md:py-28">
            <div className="max-w-6xl mx-auto text-center">
              <h2 className="text-4xl sm:text-5xl font-bold text-black mb-20 md:mb-24 max-w-4xl mx-auto">
                The better solution to discover, apply, and manage your job hunt
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                <div className="flex flex-col items-center">
                  <p className="text-base text-gray-600 mb-3">
                    Discover your perfect role
                  </p>

                  <p className="text-5xl font-semibold text-black mb-1 leading-none">
                    4x
                  </p>

                  <p className="text-xl font-bold text-gray-300">faster</p>
                </div>

                <div className="flex flex-col items-center">
                  <p className="text-base text-gray-600 mb-3">
                    Over top companies hiring
                  </p>
                  <p className="text-5xl font-semibold text-black mb-1 leading-none">
                    10K+
                  </p>
                  <p className="text-xl font-bold text-gray-300">
                    worldwide
                  </p>
                </div>

                {/* Stat 3 */}
                <div className="flex flex-col items-center">
                  <p className="text-base text-gray-600 mb-3">
                    Streamline your process with just
                  </p>
                  <p className="text-5xl font-semibold text-black mb-1 leading-none">
                    1
                  </p>
                  <p className="text-xl font-bold text-gray-300">centralized profile</p>
                </div>
              </div>
            </div>
          </section>

          <section className="py-16 md:py-24 px-6 bg-blue-50">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-12">
                Loved by job seekers worldwide
              </h2>
              <div className="space-y-8">
                {/* Testimonial 1 */}
                <blockquote className="p-6 bg-white rounded-lg shadow-sm">
                  <p className="text-gray-700 italic mb-4">
                    "Sprintly helped me land my dream job in tech within weeks. The application tracking is a game changer."
                  </p>
                  <footer className="text-gray-600 font-semibold">
                    — John Doe, Software Engineer
                  </footer>
                </blockquote>
              </div>
            </div>
          </section>

          <section className="bg-gradient-to-br from-blue-500 to-indigo-600 py-20 md:py-28 px-4 sm:px-6 lg:px-8">
            <div className="bg-white max-w-4xl mx-auto rounded-xl shadow-xl text-center py-16 md:py-20 px-6">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
                Start applying
                <span className="inline-flex items-center align-middle mx-2">
                  <span className="inline-block h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full ring-2 ring-white bg-pink-200 -ml-1"></span>
                  <span className="inline-block h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full ring-2 ring-white bg-blue-200 -ml-2 md:-ml-3"></span>
                  <span className="inline-block h-8 w-8 sm:h-10 sm:w-10 md:h-12 md:w-12 rounded-full ring-2 ring-white bg-purple-200 -ml-2 md:-ml-3"></span>
                </span>
                faster.
                <br />
                And smarter.
              </h1>

              {/* Call to Action Button */}
              <div className="mt-8 mb-12">
                <Link
                  href={getStartedLink}
                  aria-disabled={isLoadingAuth} // Use context state
                  onClick={(e) => {
                    if (isLoadingAuth) e.preventDefault(); // Use context state
                  }}
                  className={`inline-block bg-gray-900 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-700 transition text-base md:text-lg ${
                    isLoadingAuth ? "opacity-50 cursor-not-allowed" : "" // Use context state
                  }`}
                >
                  Start applying for free
                </Link>
              </div>
            </div>
          </section>
        </main>
      </DefaultLayout>
      <Footer />
    </>
  );
}
