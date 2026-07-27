import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import { Input, Button, Icon } from "@guwahati-jobs/ui";
import Head from "next/head";
import Link from "next/link";
import { jwtDecode } from "jwt-decode";

const decodeToken = (token: string): { exp: number } | null => {
  try {
    const decoded = jwtDecode<{ exp: number }>(token);
    if (decoded.exp * 1000 < Date.now()) {
      console.warn("Token expired client-side");
      return null;
    }
    return decoded;
  } catch (error) {
    console.error("Token decoding failed:", error);
    return null;
  }
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = decodeToken(token);
      if (decoded) {
        router.replace("/talent/home");
      } else {
        localStorage.removeItem("token");
        setIsCheckingAuth(false);
      }
    } else {
      setIsCheckingAuth(false);
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await axiosInstance.post("/auth/login/job-seeker", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      router.push("/talent/home");
    } catch (err: any) {
      console.error("Login error:", err);

      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else if (err.request) {
        setError("No response from server. Please try again.");
      } else {
        setError(err.message || "An unexpected error occurred.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const InfoPanelContent = () => (
    <div className="flex flex-col justify-top h-full">
      <div className="lg:hidden mb-4">
        <ul className="space-y-3">
          <li className="flex items-center">
            <Link href="/about" legacyBehavior>
              <a className="text-white hover:underline">About Us</a>
            </Link>
          </li>
          <li className="flex items-center">
            <Link href="/auth/register" legacyBehavior>
              <a className="text-white hover:underline">Registration</a>
            </Link>
          </li>
          <li className="flex items-center">
            <Link href="/" legacyBehavior>
              <a className="text-white hover:underline">Back to Homepage</a>
            </Link>
          </li>
        </ul>
      </div>

      <div className="mt-8">
        <h1 className="text-4xl font-bold mb-8 text-white">Welcome back!</h1>
        <ul className="space-y-4">
          <li className="flex items-center">
            <span className="inline-flex items-center justify-center rounded-full mr-3">
              <Icon type="check_circle" size="sm" />
            </span>
            <span className="text-white">Simply login</span>
          </li>
          <li className="flex items-center">
            <span className="inline-flex items-center justify-center rounded-full mr-3">
              <Icon type="check_circle" size="sm" />
            </span>
            <span className="text-white">Check ongoing applications</span>
          </li>
          <li className="flex items-center">
            <span className="inline-flex items-center justify-center rounded-full mr-3">
              <Icon type="check_circle" size="sm" />
            </span>
            <span className="text-white">
              Simply apply for jobs hosted by Guwahati Jobs
            </span>
          </li>
        </ul>
      </div>
    </div>
  );

  if (isCheckingAuth) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Login | Guwahati Jobs</title>
      </Head>

      <div className="min-h-screen lg:flex">
        <div className="hidden lg:flex lg:flex-col justify-between lg:w-2/5 bg-indigo-200 text-white p-12">
          <div className="text-2xl font-bold text-white">Guwahati Jobs</div>
          <div className="flex-grow flex items-center">
            <InfoPanelContent />
          </div>
          <div></div>
        </div>
        <div
          className={`fixed inset-y-0 left-0 z-30 w-full max-w-sm transform ${
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          } bg-indigo-200 text-white p-6 transition-transform duration-300 ease-in-out lg:hidden`}
        >
          <div className="flex justify-between items-center mb-8">
            <div className="text-2xl font-bold text-white">Guwahati Jobs</div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-white hover:text-gray-200"
              aria-label="Close menu"
            >
              <Icon type="close" size="md" />
            </button>
          </div>
          <InfoPanelContent />
        </div>
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black opacity-50 z-20 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        )}

        <div className="w-full lg:w-3/5 flex flex-col bg-white">
          <div className="flex justify-between items-center p-4 lg:p-6">
            <div className="flex items-center justify-between w-full lg:hidden">
              <div className="text-2xl font-bold text-dark">Guwahati Jobs</div>
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="text-gray-600 hover:text-gray-900"
                aria-label="Open menu"
              >
                <Icon type="menu" size="md" />
              </button>
            </div>

            <div className="lg:block"></div>

            <div className="hidden md:block text-sm">
              Don't have an account?{" "}
              <Link href="/auth/register" legacyBehavior>
                <a className="text-[#152e8d] hover:underline font-medium">
                  Register
                </a>
              </Link>
            </div>
          </div>

          <div className="flex-grow flex items-center justify-center p-6 sm:p-12">
            <div className="w-full max-w-md space-y-8">
              <div>
                <h2 className="text-3xl font-extrabold text-gray-900">
                  Log in to your account
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  Access job applications and talent portal
                </p>
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm">
                  {error}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-8 space-y-6">
                <div className="space-y-4">
                  <Input
                    label="Email address"
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                  <Input
                    label="Password"
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <Button
                    type="submit"
                    label={isLoading ? "Logging in..." : "Log in"}
                    className="w-full"
                    disabled={isLoading}
                  />
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
