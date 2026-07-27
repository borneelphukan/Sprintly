import React, { useState } from "react";
import { useRouter } from "next/router";
import { Button, Input, Icon } from "@guwahati-jobs/ui";

const CareerPageSettings = () => {
  const router = useRouter();
  const [showProfile, setShowProfile] = useState(false);
  const [spontaneousApplication, setSpontaneousApplication] = useState(false);
  const [domain] = useState("join.com/companies/24fawcom");

  const sidebarItems = [
    { label: "Company Details", active: false, href: "/settings/company/details" },
    { label: "Career Page", active: true, href: "/settings/company/career-page" },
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
              onClick={() => item.href && router.push(item.href)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                item.active
                  ? "bg-white"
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
              <h1 className="text-2xl font-bold text-gray-900">Career page</h1>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                label="Preview"
                variant="secondary"
                icon={{ left: <Icon type="visibility" size="xs" /> }}
              />
              <Button label="Save Changes" variant="secondary" disabled={true} />
            </div>
          </div>

          <div className="flex gap-12">
            {/* Left Column */}
            <div className="flex-1 space-y-12">
              {/* Image Gallery */}
              <section className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Image Gallery</h3>
                <div className="border-2 border-dashed border-gray-400 rounded-2xl p-16 flex flex-col items-center justify-center space-y-4 bg-gray-50/10">
                  <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                    <Icon type="image" size="sm" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="font-bold text-gray-900">Drag & drop image upload</p>
                    <p className="text-xs leading-tight max-w-xs mx-auto">
                      You can use 5 images smaller than 3.5MB and at least 752px by 480px.
                    </p>
                  </div>
                </div>
              </section>

              {/* Videos */}
              <section className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Videos</h3>
                <div className="py-12 flex flex-col items-center justify-center space-y-4">
                  <div className="text-center space-y-1">
                    <p className="font-bold text-gray-900 text-sm">No videos yet</p>
                    <p className="text-xs leading-tight">
                      You haven't added any videos yet. You can add videos from YouTube.
                    </p>
                  </div>
                  <button className="flex items-center space-x-2 text-blue-600 text-sm font-bold hover:text-blue-700 transition-colors">
                    <Icon type="add" size="xs" />
                    <span>Add video</span>
                  </button>
                </div>
              </section>

              {/* Domain */}
              <section className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Domain</h3>
                <Input
                  id="domain"
                  label="Domain"
                  value={domain}
                  onChange={() => {}}
                  readOnly
                  disabled
                  hideLabel
                  placeholder="https://"
                />
              </section>

              {/* Visibility Options */}
              <section className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 border-t border-gray-50 pt-8">Visibility Options</h3>
                <div className="space-y-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">Show company profile</p>
                      <p className="text-xs text-gray-500 max-w-sm mt-0.5">
                        Allow candidates to view your company profile on your career page.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={showProfile}
                      onChange={(e) => setShowProfile(e.target.checked)}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-sm text-gray-900">Spontaneous applications</p>
                      <p className="text-xs text-gray-500 max-w-sm mt-0.5">
                        Allow candidates to submit spontaneous applications even when no open positions match.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={spontaneousApplication}
                      onChange={(e) => setSpontaneousApplication(e.target.checked)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CareerPageSettings;
