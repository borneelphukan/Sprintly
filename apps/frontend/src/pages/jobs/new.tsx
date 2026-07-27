import React, { useState } from "react";
import Image from "next/image";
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
} from "@guwahati-jobs/ui";
import Autocomplete from "@/components/ui/Autocomplete";
import { indianCities } from "@/constants/cities";

const CreateJobPage = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("details");
  const [title, setTitle] = useState("");
  const [intro, setIntro] = useState("");
  const [tasks, setTasks] = useState("");
  const [requirements, setRequirements] = useState("");
  const [benefits, setBenefits] = useState("");
  const [category, setCategory] = useState("");
  const [office, setOffice] = useState("");
  const [employmentType, setEmploymentType] = useState("Employee");
  const [weeklyHours, setWeeklyHours] = useState("Full-time");
  const [workplace, setWorkplace] = useState("Onsite");
  const [contractType, setContractType] = useState("Permanent");
  const [language, setLanguage] = useState("English");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [salaryPeriod, setSalaryPeriod] = useState("Year");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  
  // Application Form States
  const [cvRequirement, setCvRequirement] = useState("Required");
  const [coverLetterRequirement, setCoverLetterRequirement] = useState("Optional");
  const [questions, setQuestions] = useState([
    { id: 1, question: "When are you available to start working with us?", answerType: "Date", isOptional: true, status: "Optional" }
  ]);

  const isMandatoryFieldEntered = 
    title.trim() !== "" || 
    tasks.trim() !== "" || 
    requirements.trim() !== "" || 
    category !== "" || 
    office.trim() !== "" || 
    language !== "English" || 
    employmentType !== "Employee";

  const isFormValid = 
    title.trim() !== "" && 
    tasks.trim() !== "" && 
    requirements.trim() !== "" && 
    category !== "" && 
    office.trim() !== "" && 
    language !== "" && 
    employmentType !== "";

  const sidebarItems = [
    { id: "details", label: "Job Ad Details", icon: "description" as const },
    { id: "form", label: "Application Form", icon: "assignment" as const },
    { id: "workflow", label: "Workflow", icon: "account_tree" as const },
    { id: "team", label: "Hiring Team", icon: "group" as const },
  ];

  return (
    <div className="min-h-screen">
      <header className="bg-white px-6 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center space-x-4">
          <Button
            label="Back"
            variant="secondary"
            icon={{ left: "arrow_back" }}
            onClick={() => router.back()}
          />
        </div>

        <div className="absolute left-1/2 transform -translate-x-1/2">
          <Image src="/images/logo.png" alt="JOIN Logo" width={80} height={24} priority />
        </div>

        <div className="flex items-center space-x-4">
          <div className="relative flex items-center group">
            <button className="text-gray-400 hover:text-gray-600 p-2">
              <Icon type="visibility" size="md" />
            </button>
            {!isFormValid && (
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-48 bg-gray-900 text-white text-[10px] py-2 px-3 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-[60] text-center shadow-xl">
                Complete all required fields to generate a preview of your job ad
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 border-4 border-transparent border-b-gray-900" />
              </div>
            )}
          </div>
          <Button
            label="Save as draft"
            variant="secondary"
            disabled={!isMandatoryFieldEntered}
          />
          <Button
            label="Publish"
            disabled={!isFormValid}
          />
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8 mt-4">
          {/* Sidebar */}
          <aside className="w-64 flex-shrink-0">
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === "details" || isFormValid) {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                    activeTab === item.id
                      ? "bg-blue-50 text-blue-600"
                      : (item.id === "details" || isFormValid ? "text-gray-600 hover:bg-gray-400" : "text-gray-300 cursor-not-allowed")
                  }`}
                >
                  <Icon
                    type={item.icon}
                    size="sm"
                    className={`${
                      activeTab === item.id ? "text-blue-600" : (item.id === "details" || isFormValid ? "text-gray-200" : "text-gray-100")
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1">
            {activeTab === "details" ? (
              <div className="space-y-10">
                <div className="text-center mb-12">
                  <h1 className="text-2xl font-bold">Write a compelling job ad</h1>
                </div>

                <div className="space-y-8">
                  {/* Basic Information */}
                  <div className="space-y-6">
                    <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3">Basic Information</h2>
                    
                    <Input
                      id="title"
                      label="Job title"
                      required
                      placeholder="e.g. Senior Frontend Engineer"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />

                    <div className="grid grid-cols-2 gap-6">
                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-gray-700">Category</label>
                        <DropdownMenu className="w-full">
                          <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                            <span>{category || "Select category"}</span>
                            <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-full min-w-[200px]">
                            {["Software Engineering", "Product", "Design", "Marketing", "Sales", "HR", "Finance"].map((item) => (
                              <DropdownMenuItem
                                key={item}
                                onClick={() => setCategory(item)}
                                className={category === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                              >
                                {item}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <Autocomplete
                        label="Office / Location"
                        isRequired
                        placeholder="e.g. Guwahati, India"
                        value={office}
                        onChange={setOffice}
                        suggestions={indianCities}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-gray-700">Employment type</label>
                        <DropdownMenu className="w-full">
                          <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                            <span>{employmentType || "Select type"}</span>
                            <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-full min-w-[200px]">
                            {["Employee", "Freelancer / Contractor", "Intern", "Working Student"].map((item) => (
                              <DropdownMenuItem
                                key={item}
                                onClick={() => setEmploymentType(item)}
                                className={employmentType === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                              >
                                {item}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-gray-700">Weekly hours</label>
                        <DropdownMenu className="w-full">
                          <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                            <span>{weeklyHours || "Select hours"}</span>
                            <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-full min-w-[200px]">
                            {["Full-time", "Part-time"].map((item) => (
                              <DropdownMenuItem
                                key={item}
                                onClick={() => setWeeklyHours(item)}
                                className={weeklyHours === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                              >
                                {item}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-gray-700">Workplace</label>
                        <DropdownMenu className="w-full">
                          <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                            <span>{workplace || "Select workplace"}</span>
                            <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-full min-w-[200px]">
                            {["Onsite", "Remote", "Hybrid"].map((item) => (
                              <DropdownMenuItem
                                key={item}
                                onClick={() => setWorkplace(item)}
                                className={workplace === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                              >
                                {item}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-gray-700">Contract type</label>
                        <DropdownMenu className="w-full">
                          <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                            <span>{contractType || "Select contract"}</span>
                            <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-full min-w-[200px]">
                            {["Permanent", "Fixed-term"].map((item) => (
                              <DropdownMenuItem
                                key={item}
                                onClick={() => setContractType(item)}
                                className={contractType === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                              >
                                {item}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      <div className="flex flex-col gap-1.5 w-full">
                        <label className="text-sm font-medium text-gray-700">Language of the job ad</label>
                        <DropdownMenu className="w-full">
                          <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                            <span>{language || "Select language"}</span>
                            <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="w-full min-w-[200px]">
                            {["English", "Assamese", "Hindi", "Bengali"].map((item) => (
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
                  </div>

                  {/* Job Description */}
                  <div className="space-y-6 pt-4">
                    <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3">Job Description</h2>

                    <TextArea
                      id="intro"
                      label="Introduction"
                      placeholder="Briefly introduce your company and team..."
                      value={intro}
                      onChange={(e) => setIntro(e.target.value)}
                    />

                    <TextArea
                      id="tasks"
                      label="Tasks & Responsibilities"
                      required
                      placeholder="List the key responsibilities for this position..."
                      value={tasks}
                      onChange={(e) => setTasks(e.target.value)}
                    />

                    <TextArea
                      id="requirements"
                      label="Requirements & Qualifications"
                      required
                      placeholder="List the required skills, experience, and qualifications..."
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                    />

                    <TextArea
                      id="benefits"
                      label="Benefits & Perks"
                      placeholder="List what you offer (e.g. health insurance, flexible hours)..."
                      value={benefits}
                      onChange={(e) => setBenefits(e.target.value)}
                    />
                  </div>

                  {/* Salary & Skills */}
                  <div className="space-y-6 pt-4">
                    <h2 className="text-xl font-bold text-gray-900 border-b border-gray-100 pb-3">Salary & Skills</h2>

                    <div className="flex gap-6 items-start">
                      <div className="flex-1 space-y-6">
                        <div className="grid grid-cols-3 gap-4">
                          <Input
                            id="salaryMin"
                            label="Min Salary (₹)"
                            placeholder="e.g. 500000"
                            value={salaryMin}
                            onChange={(e) => setSalaryMin(e.target.value)}
                          />

                          <Input
                            id="salaryMax"
                            label="Max Salary (₹)"
                            placeholder="e.g. 1000000"
                            value={salaryMax}
                            onChange={(e) => setSalaryMax(e.target.value)}
                          />

                          <div className="flex flex-col gap-1.5 w-full">
                            <label className="text-sm font-medium text-gray-700">Period</label>
                            <DropdownMenu className="w-full">
                              <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                                <span>{salaryPeriod || "Period"}</span>
                                <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent className="w-full min-w-[120px]">
                                {["Year", "Month", "Hour"].map((item) => (
                                  <DropdownMenuItem
                                    key={item}
                                    onClick={() => setSalaryPeriod(item)}
                                    className={salaryPeriod === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                                  >
                                    {item}
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1.5">Required Skills</label>
                          <div className="flex gap-2 mb-3">
                            <input
                              type="text"
                              placeholder="Add a skill and press Enter..."
                              value={skillInput}
                              onChange={(e) => setSkillInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && skillInput.trim()) {
                                  e.preventDefault();
                                  if (!skills.includes(skillInput.trim())) {
                                    setSkills([...skills, skillInput.trim()]);
                                  }
                                  setSkillInput("");
                                }
                              }}
                              className="flex-1 border border-gray-400 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                            />
                            <Button
                              label="Add"
                              variant="secondary"
                              onClick={() => {
                                if (skillInput.trim() && !skills.includes(skillInput.trim())) {
                                  setSkills([...skills, skillInput.trim()]);
                                  setSkillInput("");
                                }
                              }}
                            />
                          </div>

                          {skills.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {skills.map((skill, index) => (
                                <span key={index} className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border border-gray-300">
                                  {skill}
                                  <button
                                    type="button"
                                    onClick={() => setSkills(skills.filter((_, i) => i !== index))}
                                    className="hover:text-blue-800 transition-colors flex items-center"
                                  >
                                    <Icon type="close" size="xs" />
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="w-64 bg-gray-400 p-4 rounded-xl flex-shrink-0">
                        <p className="text-sm font-bold text-gray-900 mb-2">
                          Some job boards allow candidates to filter by salary
                        </p>
                        <p className="text-xs text-gray-700">
                          As a result, adding a salary range can increase your job&apos;s ranking and number of candidates.
                        </p>
                      </div>
                    </div>

                    <div className="pt-8 text-center flex justify-center">
                      <Button
                        label="Proceed to Application Form"
                        icon={{ right: "arrow_forward" }}
                        className="w-full py-2"
                        onClick={() => setActiveTab("form")}
                        disabled={!isFormValid}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : activeTab === "form" ? (
              <div className="space-y-10">
                <div className="text-center mb-12">
                  <h1 className="text-2xl font-bold">Target the right candidates</h1>
                </div>

                {/* Job Summary Card */}
                <div className="bg-white border border-gray-400 rounded-xl p-4 flex items-center gap-4 max-w-2xl mx-auto">
                  <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center">
                    <Icon type="folder_open" size="md" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{title || "Job Title"}</h3>
                    <div className="flex items-center gap-4 mt-1 text-sm">
                      <span className="flex items-center gap-1.5">
                        <Icon type="location_on" size="xs" />
                        {`${office}`}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Icon type="work" size="xs" />
                        {employmentType || "Employment Type"}
                      </span>
                      <span className="flex items-center gap-1.5">
                         <Icon type="folder_open" size="xs" />
                         {category || "Category"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Application Documents */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Application documents</h3>
                    <p className="text-sm mt-1">Customize the document requirements for this job.</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6 pb-8 border-b border-gray-100">
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-sm font-medium text-gray-700">CV</label>
                      <DropdownMenu className="w-full">
                        <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                          <span>{cvRequirement}</span>
                          <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-full min-w-[200px]">
                          {["Required", "Optional", "Off"].map((item) => (
                            <DropdownMenuItem
                              key={item}
                              onClick={() => setCvRequirement(item)}
                              className={cvRequirement === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                            >
                              {item}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-sm font-medium text-gray-700">Cover letter</label>
                      <DropdownMenu className="w-full">
                        <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                          <span>{coverLetterRequirement}</span>
                          <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-full min-w-[200px]">
                          {["Required", "Optional", "Off"].map((item) => (
                            <DropdownMenuItem
                              key={item}
                              onClick={() => setCoverLetterRequirement(item)}
                              className={coverLetterRequirement === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                            >
                              {item}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>

                {/* Screening Questions */}
                <div className="space-y-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold">Screening Questions</h3>
                      <span className="px-2.5 py-0.5 bg-gray-400 text-gray-600 text-[10px] font-bold rounded-full">Optional</span>
                    </div>
                    <p className="text-sm">Add screening questions to find the best candidates more easily</p>
                  </div>

                  <div className="flex gap-6">
                    <div className="flex-1 space-y-6">
                      {questions.map((q, idx) => (
                        <div key={idx} className="bg-white border border-gray-400 rounded-2xl p-6 space-y-4">
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold">Start date</h4>
                            <div className="flex items-center gap-3">
                              <DropdownMenu className="w-44">
                                <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                                  <span>{q.status}</span>
                                  <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-56">
                                  {[
                                    { label: "Optional", desc: "Candidate is allowed to skip it" },
                                    { label: "Required", desc: "Candidate will have to answer it" },
                                    { label: "Knockout", desc: "Rejection email will be sent next day to candidates" },
                                  ].map((opt) => (
                                    <DropdownMenuItem
                                      key={opt.label}
                                      onClick={() => {
                                        const newQuestions = [...questions];
                                        newQuestions[idx].status = opt.label;
                                        newQuestions[idx].isOptional = opt.label === "Optional";
                                        setQuestions(newQuestions);
                                      }}
                                      className={q.status === opt.label ? "bg-blue-50 text-blue-600 font-medium" : ""}
                                    >
                                      <div className="flex flex-col">
                                        <span>{opt.label}</span>
                                        <span className="text-[11px] text-gray-500 leading-tight">{opt.desc}</span>
                                      </div>
                                    </DropdownMenuItem>
                                  ))}
                                </DropdownMenuContent>
                              </DropdownMenu>

                              <button className="text-red-200 hover:bg-gray-50 px-2.5 py-1.5 border border-gray-400 rounded-lg flex items-center justify-center">
                                <Icon type="delete" size="xs" />
                              </button>
                            </div>
                          </div>
                          
                          <div className="flex gap-4">
                             <div className="flex-[2]">
                               <label className="block text-sm mb-1.5">Question</label>
                                <Input
                                  id={`question-${idx}`}
                                  label="Question"
                                  hideLabel
                                  value={q.question}
                                  onChange={(e) => {
                                    const newQuestions = [...questions];
                                    newQuestions[idx].question = e.target.value;
                                    setQuestions(newQuestions);
                                  }}
                                  placeholder="When are you available to start working with us?"
                                />
                             </div>
                             <div className="flex-1">
                               <label className="block text-sm mb-1.5">Answer type</label>
                               <DropdownMenu className="w-full">
                                 <DropdownMenuTrigger className="w-full border border-gray-400 text-gray-900 text-sm px-3 py-2 rounded-xl flex justify-between items-center bg-white outline-none focus:ring-2 focus:ring-blue-500">
                                   <span className="flex items-center gap-2">
                                     <Icon type="calendar_today" size="xs" />
                                     <span>{q.answerType}</span>
                                   </span>
                                   <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                                 </DropdownMenuTrigger>
                                 <DropdownMenuContent className="w-full min-w-[180px]">
                                   {["Date", "Short text", "Long text", "Multiple choice"].map((item) => (
                                     <DropdownMenuItem
                                       key={item}
                                       onClick={() => {
                                         const newQuestions = [...questions];
                                         newQuestions[idx].answerType = item;
                                         setQuestions(newQuestions);
                                       }}
                                       className={q.answerType === item ? "bg-blue-50 font-medium text-blue-600" : ""}
                                     >
                                       {item}
                                     </DropdownMenuItem>
                                   ))}
                                 </DropdownMenuContent>
                               </DropdownMenu>
                             </div>
                          </div>
                        </div>
                      ))}

                      {/* Add Question Area */}
                      <div className="space-y-4 pt-4">
                        <h4 className="font-bold">Add question</h4>
                        <div className="flex flex-wrap gap-2">
                          {[
                            "Current city", "Driver's license", "Visa status", 
                            "Onsite work", "Remote work", "English proficiency", 
                            "Employment type", "Shift Work", "Pronouns"
                          ].map((chip) => (
                            <button key={chip} className="px-4 py-2 bg-blue-400 text-blue-200 rounded-full text-sm hover:bg-blue-100 transition-colors">
                              {chip}
                            </button>
                          ))}
                          <DropdownMenu className="w-auto">
                            <DropdownMenuTrigger className="px-4 py-2 border border-gray-400 text-gray-900 text-sm rounded-full flex items-center gap-1 bg-white hover:bg-gray-50">
                              <span>+ Custom</span>
                              <Icon type="keyboard_arrow_down" size="xs" className="text-gray-400" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-48">
                              <DropdownMenuItem onClick={() => {}}>Custom Question</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </div>

                    {/* Info Card */}
                    <div className="w-72 bg-blue-50 p-6 rounded-2xl h-fit space-y-4">
                      <div className="flex items-start gap-3">
                         <Icon type="info" size="xs" className="text-blue-600 mt-1" />
                         <div>
                           <h4 className="font-bold text-gray-900 text-sm">New: Knockout questions</h4>
                           <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                            By setting a question as Knockout, you are able to automate the rejection of applications that do not fit the job (e.g. lack of work permit, excessive salary expectation). Candidates still appear in JOIN, but they will be automatically receiving a default rejection email the day after their application.
                           </p>
                           <button className="text-blue-600 text-xs font-bold mt-4 hover:underline">Learn more</button>
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </main>
        </div>
      </div>
    </div>
  );
};

export default CreateJobPage;
