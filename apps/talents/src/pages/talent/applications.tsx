import React from "react";
import DefaultLayout from "@/layout/DefaultLayout";
import Head from "next/head";

const AllApplicationsPage = () => {
  return (
    <>
      <Head>
        <title>Applications</title>
      </Head>
      <DefaultLayout>
        <div className="bg-white min-h-screen font-sans p-8 md:p-12">
          <div className="max-w-6xl mx-auto">
            <main>
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-900">
                  All Applications
                </h1>
              </div>

              <div className="text-center py-16 text-gray-400">
                <p className="text-lg text-dark dark:text-light">No applications yet.</p>
                <p className="text-sm mt-1 text-dark dark:text-light">
                  Start applying to jobs to see them here.
                </p>
              </div>
            </main>
          </div>
        </div>
      </DefaultLayout>
    </>
  );
};

export default AllApplicationsPage;
