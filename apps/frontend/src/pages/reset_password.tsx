import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import Swal from "sweetalert2";
import axiosInstance from "@/utils/axiosInstance";

const ResetPasswordPage = () => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTokenValid, setIsTokenValid] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const emailParam = urlParams.get("email") || "";
    const tokenParam = urlParams.get("token") || "";
    if (!emailParam || !tokenParam) {
      Swal.fire({ title: "Invalid link", text: "This password reset link is invalid or expired.", icon: "error", confirmButtonColor: "#4f6af5", confirmButtonText: "Go home" })
        .then(() => router.push("/"));
      return;
    }
    setEmail(emailParam);
    setToken(tokenParam);
    setIsTokenValid(true);
  }, [router]);

  const handleResetPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      Swal.fire({ title: "Password too short", text: "Password must be at least 6 characters long.", icon: "warning", confirmButtonColor: "#4f6af5" });
      return;
    }
    setIsLoading(true);
    try {
      await axiosInstance.post("/password/reset", { email, token, newPassword });
      Swal.fire({ title: "Password updated", text: "Your password has been reset. You can now log in.", icon: "success", confirmButtonColor: "#4f6af5", confirmButtonText: "Log in" })
        .then(() => router.push("/auth/login"));
    } catch (error: any) {
      Swal.fire({ title: "Reset failed", text: error.response?.data?.error || "An error occurred while resetting your password. Please request a new link.", icon: "error", confirmButtonColor: "#4f6af5" });
    } finally { setIsLoading(false); }
  };

  return (
    <>
      <Head><title>Set new password | Sprintly</title></Head>
      <div className="min-h-screen bg-[#f7f8fb] px-6 py-12 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <Link href="/" className="inline-flex"><Image src="/images/logo.png" alt="Sprintly" width={120} height={32} className="h-8 w-auto" priority /></Link>
          </div>
          <div className="bg-white rounded-2xl border border-gray-400 shadow-[0_4px_20px_rgba(19,19,23,0.04)] p-8">
            {isTokenValid ? (
              <>
                <h1 className="text-2xl font-bold tracking-tight text-gray-900 mb-1">Set a new password</h1>
                <p className="text-sm text-dark mb-7">Choose a strong password for your account.</p>
                <form onSubmit={handleResetPassword} className="space-y-5">
                  <div>
                    <label htmlFor="new-password" className="block text-sm font-medium text-gray-800 mb-1.5">New password</label>
                    <input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" required disabled={isLoading}
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-dark focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-colors" />
                  </div>
                  <button type="submit" disabled={isLoading} className="w-full bg-brand text-white py-2.5 px-4 rounded-xl font-semibold hover:bg-brand-dark disabled:opacity-60 transition-colors shadow-sm">
                    {isLoading ? "Saving..." : "Set new password"}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center text-dark py-6">Validating link...</div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ResetPasswordPage;
