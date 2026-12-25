import { useState, FormEvent, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import { AxiosError } from "axios";
import Head from "next/head";
import { useAuth } from "@/context/AuthContext";

interface LoginFormData { email: string; password: string; }
interface LoginErrors { email?: string; password?: string; general?: string; }
interface LoginResponse { token: string; }

const Login = () => {
  const { login, isLoggedIn, isLoadingAuth } = useAuth();
  const [formData, setFormData] = useState<LoginFormData>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!isLoadingAuth && isLoggedIn) router.replace("/dashboard/home");
  }, [isLoadingAuth, isLoggedIn, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setErrors((prev) => ({ ...prev, [id]: undefined, general: undefined }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const { data } = await axiosInstance.post<LoginResponse>("/auth/login", formData);
      if (!data?.token) {
        setErrors({ general: "Login failed: missing token." });
        return;
      }
      login(data.token);
      router.push("/dashboard/home");
    } catch (err) {
      const error = err as AxiosError<{ message: string; error?: string }>;
      const errorMessage = error.response?.data?.message || error.response?.data?.error || "Invalid credentials or server error.";
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Log in | Sprintly</title>
        <meta name="description" content="Log in to your Sprintly account" />
      </Head>

      <div className="min-h-screen bg-[#f7f8fb] flex">
        <div className="hidden lg:flex lg:w-1/2 bg-white border-r border-gray-400 p-12 flex-col justify-between">
          <Link href="/" className="inline-flex">
            <Image src="/images/logo.png" alt="Sprintly" width={130} height={36} className="h-9 w-auto" priority />
          </Link>
          <div className="max-w-md">
            <p className="text-sm font-semibold text-brand mb-3">Apply smarter</p>
            <h2 className="text-4xl font-bold tracking-tight text-gray-900 leading-tight">
              Your next application, already half done.
            </h2>
            <p className="mt-4 text-gray-600 text-lg leading-relaxed">
              Upload your CV once, get matched roles, and send tailored applications to official company portals.
            </p>
            <div className="mt-10 space-y-4">
              {["Matched jobs from top sources", "AI-tailored CV & cover letter per role", "Apply on the company’s official site"].map((t) => (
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
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-1">Welcome back</h1>
              <p className="text-sm text-dark mb-7">Log in to manage your applications.</p>

              {errors.general && (
                <div className="mb-5 p-3 bg-red-400/30 border border-red-300/60 rounded-xl text-sm text-red-100">
                  {errors.general}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-800 mb-1.5">Email</label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-dark focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
                    placeholder="you@example.com"
                    required
                  />
                  {errors.email && <p className="text-xs text-red-200 mt-1.5">{errors.email}</p>}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="password" className="block text-sm font-medium text-gray-800">Password</label>
                    <Link href="/auth/forgot-password" className="text-sm text-brand hover:text-brand-dark font-medium">
                      Forgot password?
                    </Link>
                  </div>
                  <input
                    type="password"
                    id="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-dark focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors"
                    placeholder="Enter your password"
                    required
                  />
                  {errors.password && <p className="text-xs text-red-200 mt-1.5">{errors.password}</p>}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand text-white py-2.5 px-4 rounded-xl font-semibold hover:bg-brand-dark disabled:opacity-60 transition-colors shadow-sm"
                >
                  {loading ? "Signing in..." : "Sign in"}
                </button>
              </form>
            </div>

            <p className="mt-6 text-center text-sm text-dark">
              Don&apos;t have an account?{" "}
              <Link href="/auth/register" className="text-brand hover:text-brand-dark font-semibold">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Login;
