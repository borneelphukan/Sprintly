import React, { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import DefaultLayout from "@/layout/DefaultLayout";
import {
  Button,
  Input,
  Icon,
  Tabs,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from "@guwahati-jobs/ui";

type UserSettings = {
  firstName: string;
  lastName: string;
  country: string;
  email: string;
  phoneCode: string;
  phoneNumber: string;
  linkedin: string;
  github: string;
  avatar: string | null;
};

type OtherLink = {
  id: number;
  label: string;
  url: string;
};

const defaultUserSettings: UserSettings = {
  firstName: "",
  lastName: "",
  country: "",
  email: "",
  phoneCode: "",
  phoneNumber: "",
  linkedin: "",
  github: "",
  avatar: null,
};

const defaultLinks: OtherLink[] = [];

const countries = ["Germany", "United States", "United Kingdom", "India"];
const phoneCodes = ["+49", "+1", "+44", "+91"];
const availableLanguages = ["English", "Spanish", "German", "French"];

type TabType = "profile" | "password" | "misc";

const navItems: { id: TabType; name: string }[] = [
  { id: "profile", name: "Personal settings" },
  { id: "password", name: "Password" },
  { id: "misc", name: "Misc" },
];

const SettingsPage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("profile");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Profile State
  const [formData, setFormData] = useState<UserSettings>(defaultUserSettings);
  const [initialData, setInitialData] = useState<UserSettings>(defaultUserSettings);
  const [otherLinks, setOtherLinks] = useState<OtherLink[]>(defaultLinks);
  const [initialOtherLinks, setInitialOtherLinks] = useState<OtherLink[]>(defaultLinks);

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Misc State
  const [language, setLanguage] = useState("");
  const [initialLanguage, setInitialLanguage] = useState("");
  const [notificationsEnabled] = useState(true);
  const [initialNotificationsEnabled] = useState(true);

  // Dirty State
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (router.query.tab && typeof router.query.tab === "string") {
      const tabParam = router.query.tab as TabType;
      if (navItems.some((item) => item.id === tabParam)) {
        setActiveTab(tabParam);
      }
    }
  }, [router.query.tab]);

  useEffect(() => {
    if (activeTab === "profile") {
      const formIsDirty = JSON.stringify(formData) !== JSON.stringify(initialData);
      const linksAreDirty = JSON.stringify(otherLinks) !== JSON.stringify(initialOtherLinks);
      setIsDirty(formIsDirty || linksAreDirty);
    } else if (activeTab === "password") {
      setIsDirty(
        currentPassword.length > 0 ||
        newPassword.length > 0 ||
        confirmPassword.length > 0
      );
    } else if (activeTab === "misc") {
      const languageChanged = language !== initialLanguage;
      const notificationsChanged = notificationsEnabled !== initialNotificationsEnabled;
      setIsDirty(languageChanged || notificationsChanged);
    }
  }, [
    activeTab,
    formData,
    initialData,
    otherLinks,
    initialOtherLinks,
    currentPassword,
    newPassword,
    confirmPassword,
    language,
    initialLanguage,
    notificationsEnabled,
    initialNotificationsEnabled,
  ]);

  const handleFieldChange = (fieldName: keyof UserSettings) => (value: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleDropdownSelect = (fieldName: keyof UserSettings) => (value: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleLinkChange = (id: number, value: string) => {
    setOtherLinks(otherLinks.map((link) => (link.id === id ? { ...link, url: value } : link)));
  };

  const handleRemoveLink = (id: number) => {
    setOtherLinks(otherLinks.filter((link) => link.id !== id));
  };

  const handleAddLink = () => {
    const newLink: OtherLink = {
      id: Date.now(),
      label: "Another link",
      url: "",
    };
    setOtherLinks([...otherLinks, newLink]);
  };

  const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxMB = 2.5;
    if (file.size > maxMB * 1024 * 1024) {
      alert(`File size exceeds maximum allowed limit of ${maxMB} MB.`);
      if (e.target) e.target.value = "";
      return;
    }

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      alert("Only PNG, JPG, and JPEG image files are allowed.");
      if (e.target) e.target.value = "";
      return;
    }

    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const response = await fetch(`${API_URL}/job-seeker/avatar`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: uploadFormData,
      });

      if (response.ok) {
        const data = await response.json();
        const avatarUrl = data.url.startsWith("http") ? data.url : `${API_URL}${data.url}`;
        setFormData((prev) => ({ ...prev, avatar: avatarUrl }));
      } else {
        const previewUrl = URL.createObjectURL(file);
        setFormData((prev) => ({ ...prev, avatar: previewUrl }));
      }
    } catch (err) {
      console.error("Avatar upload error:", err);
      const previewUrl = URL.createObjectURL(file);
      setFormData((prev) => ({ ...prev, avatar: previewUrl }));
    } finally {
      if (e.target) e.target.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;

    if (activeTab === "profile") {
      console.log("Saving profile data:", { formData, otherLinks });
      setInitialData(formData);
      setInitialOtherLinks(otherLinks);
    } else if (activeTab === "password") {
      if (newPassword !== confirmPassword) {
        alert("New passwords do not match.");
        return;
      }
      console.log("Changing password...");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else if (activeTab === "misc") {
      console.log("Saving misc settings:", { language, notificationsEnabled });
      setInitialLanguage(language);
    }
  };

  const handleConfirmDeleteAccount = () => {
    console.log("Deleting account...");
  };

  const tabsData = [
    {
      value: "profile",
      label: "Personal settings",
      content: (
        <div className="space-y-10 pt-4">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              General information
            </h2>
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                {formData.avatar ? (
                  <img
                    src={formData.avatar}
                    alt="Avatar"
                    className="h-16 w-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                    <Icon type="person" size="lg" />
                  </div>
                )}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/png, image/jpeg, image/jpg"
                  className="hidden"
                  onChange={handleAvatarFileChange}
                />
                <Button
                  type="button"
                  label="Upload Avatar"
                  variant="primary"
                  onClick={() => fileInputRef.current?.click()}
                />
                {formData.avatar && (
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, avatar: null }))}
                    className="flex items-center justify-center p-2 text-red-200 hover:text-red-100"
                  >
                    <Icon type="delete" size="sm" />
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-200 ml-20 -mt-2">
                PNG, JPG, or JPEG, max 2.5 MB
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="First name"
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleFieldChange("firstName")(e.target.value)}
                  placeholder="First name"
                />
                <Input
                  label="Last name"
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleFieldChange("lastName")(e.target.value)}
                  placeholder="Last name"
                />
              </div>

              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-sm font-medium text-gray-700">City of Residence</label>
                <DropdownMenu className="w-full">
                  <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                    <span>{formData.country || "Select city"}</span>
                    <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full min-w-[200px]">
                    {countries.map((item) => (
                      <DropdownMenuItem
                        key={item}
                        onClick={() => handleDropdownSelect("country")(item)}
                        className={formData.country === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                      >
                        {item}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <Input
                label="Email"
                id="email"
                type="email"
                value={formData.email}
                onChange={() => { }}
                readOnly
                disabled
                placeholder="Email address"
              />

              <div>
                <label
                  htmlFor="phoneNumber"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Phone number
                </label>
                <div className="flex items-start space-x-2">
                  <DropdownMenu className="w-28">
                    <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                      <span>{formData.phoneCode || "Code"}</span>
                      <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-28">
                      {phoneCodes.map((item) => (
                        <DropdownMenuItem
                          key={item}
                          onClick={() => handleDropdownSelect("phoneCode")(item)}
                          className={formData.phoneCode === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                        >
                          {item}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Input
                    label="Phone number"
                    id="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={(e) => handleFieldChange("phoneNumber")(e.target.value)}
                    placeholder="Phone number"
                    hideLabel
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Professional links
            </h2>
            <div className="space-y-6">
              <Input
                label="LinkedIn"
                id="linkedin"
                value={formData.linkedin}
                onChange={(e) => handleFieldChange("linkedin")(e.target.value)}
                placeholder="LinkedIn profile URL"
                icon={{ left: "link" }}
              />
              <Input
                label="Github"
                id="github"
                value={formData.github}
                onChange={(e) => handleFieldChange("github")(e.target.value)}
                placeholder="GitHub profile URL"
                icon={{ left: "code" }}
              />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Other links
            </h2>
            <div className="space-y-6">
              {otherLinks.map((link) => (
                <div key={link.id} className="relative">
                  <Input
                    label={link.label}
                    id={`link-${link.id}`}
                    value={link.url}
                    onChange={(e) => handleLinkChange(link.id, e.target.value)}
                    placeholder="Enter URL"
                    icon={{ left: "link" }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLink(link.id)}
                    className="absolute top-8 right-0 flex items-center pr-3 h-10 text-gray-400 hover:text-gray-600"
                  >
                    <Icon type="close" size="sm" />
                  </button>
                </div>
              ))}
              <Button
                label="Add link"
                variant="secondary"
                icon={{ left: "add" }}
                onClick={handleAddLink}
                className="w-full"
              />
            </div>
          </section>
        </div>
      ),
    },
    {
      value: "password",
      label: "Password",
      content: (
        <section className="pt-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Account settings
          </h2>
          <div className="space-y-6 max-w-md">
            <Input
              type="password"
              id="currentPassword"
              label="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
            />
            <Input
              type="password"
              id="newPassword"
              label="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password"
            />
            <Input
              type="password"
              id="confirmPassword"
              label="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>
        </section>
      ),
    },
    {
      value: "misc",
      label: "Misc",
      content: (
        <div className="space-y-10 pt-4">
          <section>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Application settings
            </h2>
            <div className="space-y-6 max-w-md">
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-sm font-medium text-gray-700">App language</label>
                <DropdownMenu className="w-full">
                  <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                    <span>{language || "Select language"}</span>
                    <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full min-w-[200px]">
                    {availableLanguages.map((item) => (
                      <DropdownMenuItem
                        key={item}
                        onClick={() => setLanguage(item)}
                        className={language === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                      >
                        {item}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </section>

          <section>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button label="Delete my account" variant="destructive" />
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your
                    account and remove all of your data, applications, and profile information from our servers.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-red-200 text-white hover:bg-red-600"
                    onClick={handleConfirmDeleteAccount}
                  >
                    Delete Account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </section>
        </div>
      ),
    },
  ] as const;

  return (
    <>
      <Head>
        <title>Settings | Guwahati Jobs</title>
      </Head>
      <DefaultLayout>
        <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8 font-sans">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
            <header className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Settings</h1>

              <Button
                type="submit"
                label="Save changes"
                disabled={!isDirty}
              />
            </header>

            <Tabs
              tabs={tabsData}
              activeTab={activeTab}
              onTabChange={(tab) => {
                const newTab = tab as TabType;
                setActiveTab(newTab);
                router.push({ query: { tab: newTab } }, undefined, { shallow: true });
              }}
            />
          </form>
        </div>
      </DefaultLayout>
    </>
  );
};

export default SettingsPage;
