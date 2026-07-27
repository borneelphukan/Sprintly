import React, { useState } from "react";
import { useRouter } from "next/router";
import {
  Button,
  Input,
  TextArea,
  Icon,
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

const CompanyDetailsPage = () => {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("Graminate");
  const [website, setWebsite] = useState("24faw.com");
  const [employees, setEmployees] = useState("");
  const [industry, setIndustry] = useState("");
  const [country] = useState("India");
  const [about, setAbout] = useState("");
  const [mission, setMission] = useState("");
  const [isDeletionExpanded, setIsDeletionExpanded] = useState(false);

  const initialData = {
    companyName: "Graminate",
    website: "24faw.com",
    employees: "",
    industry: "",
  };

  const hasChanges =
    companyName !== initialData.companyName ||
    website !== initialData.website ||
    employees !== initialData.employees ||
    industry !== initialData.industry;

  const sidebarItems = [
    { label: "Company Details", active: true },
    { label: "Career Page", active: false },
    { label: "Social Sharing", active: false },
    { label: "Offices", active: false },
    { label: "Pipelines", active: false },
    { label: "Email Templates", active: false },
    { label: "Scorecards", active: false },
    { label: "Team", active: false },
    { label: "Billing", active: false },
    { label: "Job Widget", active: false },
    { label: "Integrations", active: false },
  ];

  return (
    <div className="min-h-screen bg-white flex">
      {/* Settings Sidebar */}
      <aside className="w-72 flex flex-shrink-0 flex-col pt-6 bg-gray-50">
        <div className="px-6 mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 px-3 py-1.5 border border-gray-300 rounded-lg text-sm font-medium transition-colors"
          >
            <Icon type="close" size="xs" />
            <span>Close</span>
          </button>
        </div>

        <div className="px-6 mb-4">
          <h2 className="text-xl font-bold text-gray-900">Settings</h2>
        </div>

        <nav className="flex-1 px-3 space-y-0.5">
          <div className="px-3 mb-2 flex items-center space-x-2 text-xs font-bold uppercase tracking-wider mt-4">
            <Icon type="domain" size="xs" />
            <span>Graminate</span>
          </div>
          {sidebarItems.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                if (item.label === "Company Details") router.push("/settings/company/details");
                if (item.label === "Career Page") router.push("/settings/company/career-page");
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${item.active
                ? "bg-white bg-gray-300"
                : "text-gray-600 hover:bg-gray-400"
                }`}
            >
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-8 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-xs font-medium">
                <Icon type="domain" size="xs" />
                <span>Graminate</span>
                <Icon type="chevron_right" size="xs" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Company Details</h1>
            </div>
            <Button
              label="Save Changes"
              variant={hasChanges ? "primary" : "secondary"}
              disabled={!hasChanges}
            />
          </div>

          <div className="space-y-12">
            {/* Company Logo Section */}
            <section className="space-y-6">
              <h3 className="text-lg">Company logo</h3>
              <div className="flex items-start space-x-6">
                <div className="w-20 h-20 bg-gray-400 rounded-full flex items-center justify-center">
                  <Icon type="photo_camera" size="lg" />
                </div>
                <div className="space-y-1">
                  <div className="flex space-x-3">
                    <button className="text-blue-600 text-sm font-medium hover:underline">
                      Upload Logo
                    </button>
                    <button className="text-red-600 text-sm font-medium hover:underline">
                      Delete Logo
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    The picture must be at least 224×224px
                  </p>
                </div>
              </div>
            </section>

            {/* Company Information Section */}
            <section className="space-y-8">
              <h3 className="text-lg">Company information</h3>

              <div className="max-w-2xl space-y-6">
                <Input
                  label="Company name"
                  id="companyName"
                  required
                  value={companyName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCompanyName(e.target.value)}
                  placeholder="Enter company name"
                />

                <Input
                  label="Company website"
                  id="website"
                  required
                  value={website}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setWebsite(e.target.value)}
                  placeholder="https://e.g. example.com"
                />

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-sm font-medium text-gray-700">Number of employees</label>
                  <DropdownMenu className="w-full">
                    <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                      <span>{employees || "Select employees"}</span>
                      <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full min-w-[200px]">
                      {["1-10", "11-50", "51-200", "201-500", "500+"].map((item) => (
                        <DropdownMenuItem
                          key={item}
                          onClick={() => setEmployees(item)}
                          className={employees === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                        >
                          {item}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex flex-col gap-1.5 w-full">
                  <label className="text-sm font-medium text-gray-700">Industry</label>
                  <DropdownMenu className="w-full">
                    <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                      <span>{industry || "Select industry"}</span>
                      <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full min-w-[200px]">
                      {["Technology", "Finance", "Healthcare", "Education", "Other"].map((item) => (
                        <DropdownMenuItem
                          key={item}
                          onClick={() => setIndustry(item)}
                          className={industry === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                        >
                          {item}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <Input
                  label="Country"
                  id="country"
                  value={country}
                  onChange={() => { }}
                  readOnly
                  disabled
                />
              </div>
            </section>

            <hr className="border-gray-400" />

            <section className="space-y-3">
              <h3 className="text-lg">Social Media</h3>
              <div className="max-w-2xl">
                <DropdownMenu className="w-full">
                  <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                    <span className="flex items-center gap-2">
                      <Icon type="add" size="xs" />
                      <span>Add new profile</span>
                    </span>
                    <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-full min-w-[200px]">
                    {["LinkedIn", "Twitter", "Facebook", "Instagram"].map((item) => (
                      <DropdownMenuItem key={item}>
                        {item}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </section>

            <hr className="border-gray-400" />

            {/* About Section */}
            <section className="space-y-6">
              <h3 className="text-lg">About</h3>
              <div className="max-w-2xl space-y-8">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <label className="text-gray-700">About your company</label>
                    <span className="text-gray-200">{about.length} / 1000</span>
                  </div>
                  <TextArea
                    id="about"
                    label="About your company"
                    value={about}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setAbout(e.target.value.substring(0, 1000))}
                    placeholder="Describe your company"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm font-medium">
                    <label className="text-gray-700">Mission</label>
                    <span className="text-gray-200">{mission.length} / 1000</span>
                  </div>
                  <TextArea
                    id="mission"
                    label="Mission"
                    value={mission}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMission(e.target.value.substring(0, 1000))}
                    placeholder="Describe the mission of your company"
                  />
                </div>
              </div>
            </section>

            <hr className="border-gray-400" />

            {/* Account deletion Section */}
            <section className="space-y-4 pt-4">
              <h3 className="text-lg font-medium">Account deletion</h3>
              <div className="max-w-2xl space-y-4">
                <p className="text-sm text-gray-700 leading-relaxed">
                  This section allows you to permanently remove your account from our platform. If you no longer wish to use our services, you can initiate the account deletion process here. Please note that this action is irreversible and will result in the deletion of all your personal data associated with the account.
                </p>
                <button
                  onClick={() => setIsDeletionExpanded(!isDeletionExpanded)}
                  className="text-blue-600 text-sm font-medium hover:underline focus:outline-none"
                >
                  {isDeletionExpanded ? "Show less" : "Show more"}
                </button>

                {isDeletionExpanded && (
                  <div className="pt-4">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button label="Delete Account" variant="destructive" />
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. All company profile information, job postings, and applicant data will be permanently removed.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-red-200 text-white hover:bg-red-600"
                            onClick={() => console.log("Company account deleted")}
                          >
                            Delete Account
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CompanyDetailsPage;
