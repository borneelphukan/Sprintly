import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import axiosInstance from "@/utils/axiosInstance";
import Head from "next/head";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await axiosInstance.post("/password/forgot", { email });
      setMessage(response.data.message || "Password reset link sent to your email.");
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Failed to send reset link. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head><title>Forgot password | Sprintly</title></Head>
      <div className="min-h-screen bg-[#f7f8fb] px-6 py-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex"><Image src="/images/logo.png" alt="Sprintly" width={120} height={32} className="h-8 w-auto" priority /></Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-400 shadow-[0_4px_20px_rgba(19,19,23,0.04)] p-8">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-1">Reset your password</h1>
            <p className="text-sm text-dark mb-7">Enter your email and we’ll send you a reset link.</p>

            {message && <div className="mb-5 p-3.5 bg-green-50 border border-green-200 rounded-xl text-sm text-green-800">{message}</div>}
            {error && <div className="mb-5 p-3.5 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-800 mb-1.5">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-dark focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors" />
              </div>
              <button type="submit" disabled={isLoading} className="w-full bg-brand text-white py-2.5 px-4 rounded-xl font-semibold hover:bg-brand-dark disabled:opacity-60 transition-colors shadow-sm">
                {isLoading ? "Sending..." : "Send reset link"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link href="/auth/login" className="text-sm font-medium text-brand hover:text-brand-dark">Back to login</Link>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-dark">
            No account yet? <Link href="/auth/register" className="text-brand hover:text-brand-dark font-semibold">Create one</Link>
          </p>
        </div>
      </div>
    </>
  );
}
