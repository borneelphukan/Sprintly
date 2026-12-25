import { useState, FormEvent, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import { AxiosError } from "axios";
import axiosInstance from "@/utils/axiosInstance";
import Head from "next/head";
import { useAuth } from "@/context/AuthContext";

interface FormData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}
interface FormErrors {
  first_name?: string; last_name?: string; email?: string; password?: string;
  confirmPassword?: string; terms?: string; general?: string;
}
interface LoginResponse { token: string; }

const Register = () => {
  const { login, isLoggedIn, isLoadingAuth } = useAuth();
  const [formData, setFormData] = useState<FormData>({ first_name: "", last_name: "", email: "", password: "", confirmPassword: "", terms: false });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isLoadingAuth && isLoggedIn) router.replace("/dashboard/home");
  }, [isLoadingAuth, isLoggedIn, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [id]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [id]: undefined, general: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.first_name.trim()) newErrors.first_name = "First name is required.";
    if (!formData.last_name.trim()) newErrors.last_name = "Last name is required.";
    if (!formData.email.trim()) newErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = "Enter a valid email.";
    if (!formData.password) newErrors.password = "Password is required.";
    else if (formData.password.length < 8) newErrors.password = "Password must be at least 8 characters.";
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match.";
    if (!formData.terms) newErrors.terms = "You must accept the terms.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const { confirmPassword, terms, ...registrationData } = formData;
      await axiosInstance.post("/auth/register", registrationData);
      const { data } = await axiosInstance.post<LoginResponse>("/auth/login", { email: formData.email, password: formData.password });
      if (data?.token) { login(data.token); router.push("/dashboard/home"); }
      else { router.push("/auth/login"); }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const axiosError = error as AxiosError<{ message: string; error?: string | string[] }>;
        const msg = axiosError.response?.data?.message;
        const err = axiosError.response?.data?.error;
        const detail = Array.isArray(err) ? err.join(", ") : err || msg || "Registration failed.";
        setErrors({ general: detail });
      } else {
        setErrors({ general: "An unexpected error occurred. Please try again." });
      }
    } finally { setIsLoading(false); }
  };

  const inputCls = "w-full px-3.5 py-2.5 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-dark focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors";

  return (
    <>
      <Head>
        <title>Create account | Sprintly</title>
        <meta name="description" content="Create your Sprintly account" />
      </Head>
      <div className="min-h-screen bg-[#f7f8fb] flex">
        <div className="hidden lg:flex lg:w-1/2 bg-white border-r border-gray-400 p-12 flex-col justify-between">
          <Link href="/" className="inline-flex">
            <Image src="/images/logo.png" alt="Sprintly" width={130} height={36} className="h-9 w-auto" priority />
          </Link>
          <div className="max-w-md">
            <p className="text-sm font-semibold text-brand mb-3">Get started free</p>
            <h2 className="text-4xl font-bold tracking-tight text-gray-900 leading-tight">
              One profile. Every application, tailored.
            </h2>
            <p className="mt-4 text-gray-600 text-lg leading-relaxed">
              Create your account, upload your documents once, and let Sprintly handle the repetitive parts of applying.
            </p>
            <div className="mt-10 space-y-4">
              {["Upload your CV & cover letter once", "Get roles matched to your preferences", "Tailor and apply through official portals"].map((t) => (
                <div key={t} className="flex items-center gap-3 text-sm text-gray-700">
                  <span className="w-5 h-5 rounded-full bg-brand-soft text-brand flex items-center justify-center text-[11px] font-bold">✓</span>
                  {t}
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-dark">© {new Date().getFullYear()} Sprintly</p>
        </div>

        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            <div className="lg:hidden mb-8">
              <Link href="/" className="inline-flex">
                <Image src="/images/logo.png" alt="Sprintly" width={120} height={32} className="h-8 w-auto" priority />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-gray-400 shadow-[0_4px_20px_rgba(19,19,23,0.04)] p-8">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-1">Create your account</h1>
              <p className="text-sm text-dark mb-7">Start applying smarter in minutes.</p>

              {errors.general && (
                <div className="mb-5 p-3 bg-red-400/30 border border-red-300/60 rounded-xl text-sm text-red-100">
                  {errors.general}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="first_name" className="block text-sm font-medium text-gray-800 mb-1.5">First name</label>
                    <input id="first_name" value={formData.first_name} onChange={handleChange} className={inputCls} placeholder="Jane" required />
                    {errors.first_name && <p className="text-xs text-red-200 mt-1.5">{errors.first_name}</p>}
                  </div>
                  <div>
                    <label htmlFor="last_name" className="block text-sm font-medium text-gray-800 mb-1.5">Last name</label>
                    <input id="last_name" value={formData.last_name} onChange={handleChange} className={inputCls} placeholder="Doe" required />
                    {errors.last_name && <p className="text-xs text-red-200 mt-1.5">{errors.last_name}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-800 mb-1.5">Email</label>
                  <input id="email" type="email" value={formData.email} onChange={handleChange} className={inputCls} placeholder="you@example.com" required />
                  {errors.email && <p className="text-xs text-red-200 mt-1.5">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-800 mb-1.5">Password</label>
                  <input id="password" type="password" value={formData.password} onChange={handleChange} className={inputCls} placeholder="At least 8 characters" required />
                  {errors.password && <p className="text-xs text-red-200 mt-1.5">{errors.password}</p>}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-800 mb-1.5">Confirm password</label>
                  <input id="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} className={inputCls} placeholder="Re-enter your password" required />
                  {errors.confirmPassword && <p className="text-xs text-red-200 mt-1.5">{errors.confirmPassword}</p>}
                </div>

                <label className="flex items-start gap-2.5 text-sm text-gray-600 pt-1">
                  <input id="terms" type="checkbox" checked={formData.terms} onChange={handleChange} className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand/30" />
                  <span>I agree to the terms and privacy policy.</span>
                </label>
                {errors.terms && <p className="text-xs text-red-200">{errors.terms}</p>}

                <button type="submit" disabled={isLoading} className="w-full bg-brand text-white py-2.5 px-4 rounded-xl font-semibold hover:bg-brand-dark disabled:opacity-60 transition-colors shadow-sm mt-2">
                  {isLoading ? "Creating account..." : "Create account"}
                </button>
              </form>
            </div>

            <p className="mt-6 text-center text-sm text-dark">
              Already have an account?{" "}
              <Link href="/auth/login" className="text-brand hover:text-brand-dark font-semibold">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;
