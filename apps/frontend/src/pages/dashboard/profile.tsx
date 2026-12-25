import React, { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";
import axiosInstance from "@/utils/axiosInstance";
import DefaultLayout from "@/layout/DefaultLayout";
import { Button, Icon } from "@sprintly/ui";

type User = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  country?: string;
  pin_code?: string;
  headline?: string;
  cv?: string;
  cover_letter?: string;
};

const Profile = () => {
  const [userData, setUserData] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const { user: authUser, isLoggedIn, isLoadingAuth } = useAuth();
  const router = useRouter();
  const cvRef = useRef<HTMLInputElement>(null);
  const clRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      if (isLoadingAuth) return;
      if (!isLoggedIn || !authUser) {
        setError("Please log in to view your profile.");
        setIsLoading(false);
        return;
      }
      try {
        const response = await axiosInstance.get(`/candidates/me`);
        setUserData(response.data);
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || "An error occurred while fetching your profile.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchUserData();
  }, [isLoggedIn, authUser, isLoadingAuth]);

  const getFileNameFromUrl = (url: string) => {
    try { return decodeURIComponent(url).split("/").pop() || "Document"; } catch { return "Document"; }
  };

  const getDocUrl = (url?: string | null) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
    return `${base.replace(/\/$/, "")}${url.startsWith("/") ? "" : "/"}${url}`;
  };

  const onDocChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "CV_DRAFT" | "COVER_LETTER_DRAFT",
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    setUploadMessage(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", type);
      await axiosInstance.post("/documents", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const response = await axiosInstance.get("/candidates/me");
      setUserData(response.data);
      setUploadMessage(
        type === "CV_DRAFT" ? "CV uploaded." : "Cover letter uploaded.",
      );
    } catch (err: any) {
      setUploadError(err?.response?.data?.message || "Upload failed.");
    } finally {
      if (e.target) e.target.value = "";
    }
  };

  const formatAddress = () => {
    if (!userData) return null;
    return [userData.address_line_1, userData.address_line_2, userData.city, userData.country, userData.pin_code].filter(Boolean).join(", ");
  };
  const fullAddress = formatAddress();

  if (isLoading || isLoadingAuth) {
    return (
      <DefaultLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="flex items-center gap-3 text-dark">
            <span className="w-5 h-5 rounded-full border-2 border-gray-400 border-t-brand animate-spin" />
            <span className="text-sm font-medium">Loading profile...</span>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  if (error) {
    return (
      <DefaultLayout>
        <div className="p-8 max-w-2xl mx-auto">
          <div className="rounded-2xl border border-red-300 bg-red-400/40 p-6 text-red-100">
            <p className="font-semibold">Couldn’t load profile</p>
            <p className="text-sm mt-1 opacity-90">{error}</p>
          </div>
        </div>
      </DefaultLayout>
    );
  }

  return (
    <>
      <Head>
        <title>{userData ? `${userData.first_name} ${userData.last_name} | Profile` : "Profile"}</title>
      </Head>
      <DefaultLayout>
        <div className="p-6 md:p-10">
          <div className="max-w-4xl mx-auto space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">Profile</h1>
                <p className="text-dark mt-1">Your personal details and base application documents.</p>
              </div>
              <Button label="Edit profile" variant="primary" onClick={() => router.push("/dashboard/settings")} />
            </header>

            <div className="bg-white rounded-2xl border border-gray-400 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-gray-900">{userData?.first_name} {userData?.last_name}</h2>
                  {userData?.headline && <p className="text-gray-600 mt-0.5">{userData.headline}</p>}
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-dark">
                    {userData?.email && <span className="inline-flex items-center gap-1.5"><Icon type="mail" size="xs" />{userData.email}</span>}
                    {fullAddress && <span className="inline-flex items-center gap-1.5"><Icon type="location_on" size="xs" />{fullAddress}</span>}
                  </div>
                </div>
              </div>
            </div>

            <section className="bg-white rounded-2xl border border-gray-400 p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Contact details</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <dt className="text-xs font-medium text-dark uppercase tracking-wide">Email</dt>
                  <dd className="text-sm text-gray-800 mt-1">{userData?.email || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-dark uppercase tracking-wide">Phone</dt>
                  <dd className="text-sm text-gray-800 mt-1">{userData?.phone_number || "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-dark uppercase tracking-wide">Location</dt>
                  <dd className="text-sm text-gray-800 mt-1">{fullAddress || "—"}</dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-2xl border border-gray-400 p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-gray-900">
                  Application documents
                </h2>
                <p className="text-sm text-dark mt-1">
                  Upload your base CV and cover letter once. We’ll tailor them
                  for each job you apply to.
                </p>
              </div>

              {uploadError && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {uploadError}
                </div>
              )}
              {uploadMessage && (
                <div className="p-3.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
                  {uploadMessage}
                </div>
              )}

              <div className="rounded-xl border border-gray-400 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-light flex items-center justify-center text-dark flex-shrink-0">
                    <Icon type="description" size="md" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">CV</p>
                    <p className="text-sm text-dark truncate">
                      {userData?.cv
                        ? getFileNameFromUrl(userData.cv)
                        : "No CV uploaded"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {userData?.cv && (
                    <a
                      href={getDocUrl(userData.cv)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-brand hover:text-brand-dark"
                    >
                      View
                    </a>
                  )}
                  <input
                    ref={cvRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="hidden"
                    onChange={(e) => onDocChange(e, "CV_DRAFT")}
                  />
                  <Button
                    type="button"
                    label={userData?.cv ? "Replace" : "Upload CV"}
                    variant="secondary"
                    onClick={() => cvRef.current?.click()}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-gray-400 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-light flex items-center justify-center text-dark flex-shrink-0">
                    <Icon type="description" size="md" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900">
                      Cover letter
                    </p>
                    <p className="text-sm text-dark truncate">
                      {userData?.cover_letter
                        ? getFileNameFromUrl(userData.cover_letter)
                        : "No cover letter uploaded"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {userData?.cover_letter && (
                    <a
                      href={getDocUrl(userData.cover_letter)}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-medium text-brand hover:text-brand-dark"
                    >
                      View
                    </a>
                  )}
                  <input
                    ref={clRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.txt"
                    className="hidden"
                    onChange={(e) => onDocChange(e, "COVER_LETTER_DRAFT")}
                  />
                  <Button
                    type="button"
                    label={
                      userData?.cover_letter ? "Replace" : "Upload cover letter"
                    }
                    variant="primary"
                    onClick={() => clRef.current?.click()}
                  />
                </div>
              </div>
            </section>
          </div>
        </div>
      </DefaultLayout>
    </>
  );
};

export default Profile;
