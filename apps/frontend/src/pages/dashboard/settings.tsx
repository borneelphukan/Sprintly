import React, { useEffect, useState } from "react";
import Head from "next/head";
import DefaultLayout from "@/layout/DefaultLayout";
import axiosInstance from "@/utils/axiosInstance";
import { Button, Input, Select } from "@sprintly/ui";

type ProfileForm = {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  city: string;
  country: string;
  headline: string;
};

const empty: ProfileForm = {
  first_name: "",
  last_name: "",
  email: "",
  phone_number: "",
  city: "",
  country: "",
  headline: "",
};

const SettingsPage = () => {
  const [form, setForm] = useState<ProfileForm>(empty);
  const [initial, setInitial] = useState<ProfileForm>(empty);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const toForm = (d: any): ProfileForm => ({
    first_name: d.first_name || "",
    last_name: d.last_name || "",
    email: d.email || "",
    phone_number: d.phone_number || "",
    city: d.city || "",
    country: d.country || "",
    headline: d.headline || "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosInstance.get("/candidates/me");
        const next = toForm(res.data || {});
        setForm(next);
        setInitial(next);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set =
    (k: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }));

  const onEdit = () => {
    setError(null);
    setMessage(null);
    setIsEditing(true);
  };

  const onCancel = () => {
    setForm(initial);
    setIsEditing(false);
    setError(null);
    setMessage(null);
  };

  const onSave = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      // Never send locked identity fields to the backend.
      const payload = {
        phone_number: form.phone_number || undefined,
        city: form.city || undefined,
        country: form.country || undefined,
        headline: form.headline || undefined,
      };
      const res = await axiosInstance.patch("/candidates/me", payload);
      const next = toForm(res.data || {});
      setForm(next);
      setInitial(next);
      setIsEditing(false);
      setMessage(
        "Profile saved. Your selected country will be used for job matching.",
      );
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const COUNTRIES = [
    "India",
    "Germany",
    "Canada",
    "Ireland",
    "United States",
    "United Kingdom",
  ];

  // Radix Select items cannot use an empty string as their value;
  // the placeholder is rendered by triggerPlaceholder instead.
  const countryValues = COUNTRIES.map((country) => ({
    label: country,
    value: country,
  }));

  return (
    <>
      <Head>
        <title>Settings | Sprintly</title>
      </Head>
      <DefaultLayout>
        <div className="p-6 md:p-10">
          <div className="max-w-4xl mx-auto space-y-6">
            <header>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Settings
              </h1>
              <p className="text-dark mt-1">
                Manage your profile details and the country used to find jobs.
              </p>
            </header>

            {loading ? (
              <div className="bg-white rounded-2xl border border-gray-400 p-10 text-center text-dark">
                Loading...
              </div>
            ) : (
              <div className="space-y-6">
                {error && (
                  <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                    {error}
                  </div>
                )}
                {message && (
                  <div className="p-3.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">
                    {message}
                  </div>
                )}

                <section className="bg-white rounded-2xl border border-gray-400 p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-gray-900">
                        Profile
                      </h2>
                      <p className="text-sm text-dark mt-1">
                        Your name and email are fixed. Edit your other details
                        and select the country where you want to find jobs.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-start flex-shrink-0">
                      {isEditing ? (
                        <>
                          <Button
                            type="button"
                            label="Cancel"
                            variant="secondary"
                            onClick={onCancel}
                            disabled={saving}
                          />
                          <Button
                            type="button"
                            label={saving ? "Saving..." : "Save"}
                            onClick={onSave}
                            disabled={!dirty || saving}
                          />
                        </>
                      ) : (
                        <Button type="button" label="Edit" onClick={onEdit} />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="First name"
                      id="first_name"
                      value={form.first_name}
                      disabled
                      readOnly
                    />
                    <Input
                      label="Last name"
                      id="last_name"
                      value={form.last_name}
                      disabled
                      readOnly
                    />
                  </div>

                  <Input
                    label="Headline"
                    id="headline"
                    value={form.headline}
                    onChange={set("headline")}
                    disabled={!isEditing}
                    placeholder="e.g. Frontend Engineer"
                  />

                  <Input
                    label="Email"
                    id="email"
                    type="email"
                    value={form.email}
                    disabled
                    readOnly
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Phone number"
                      id="phone_number"
                      value={form.phone_number}
                      onChange={set("phone_number")}
                      disabled={!isEditing}
                    />
                    <Input
                      label="City"
                      id="city"
                      value={form.city}
                      onChange={set("city")}
                      disabled={!isEditing}
                    />
                  </div>

                  <Select
                    id="country"
                    label="Country of Choice"
                    value={form.country || undefined}
                    onValueChange={(value) =>
                      setForm((p) => ({ ...p, country: value }))
                    }
                    values={countryValues}
                    triggerPlaceholder="Select a country"
                    disabled={!isEditing}
                    hint="Jobs will be fetched from the country you select."
                  />
                </section>

              </div>
            )}
          </div>
        </div>
      </DefaultLayout>
    </>
  );
};

export default SettingsPage;
