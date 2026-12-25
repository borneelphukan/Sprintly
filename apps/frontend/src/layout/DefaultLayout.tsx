import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";

type HomepageLink = {
  href: string;
  label: string;
  icon?: any;
};

const homepageNavLinks: HomepageLink[] = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "Features" },
];

type User = {
  first_name: string;
  last_name: string;
};

type Props = {
  children: React.ReactNode;
  noSidebar?: boolean;
  sidebar?: React.ReactNode;
};

const DefaultLayout = ({ children, noSidebar = false, sidebar }: Props) => {
  const router = useRouter();
  const currentPath = router.pathname;

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

      if (!token) {
        setIsLoggedIn(false);
        setUser(null);
        setLoading(false);
        if (!noSidebar) {
          router.replace("/auth/login");
        }
        return;
      }

      try {
        const res = await axiosInstance.get("/candidates/me");
        if (res.data) {
          setUser({ first_name: res.data.first_name, last_name: res.data.last_name });
          setIsLoggedIn(true);
        } else {
          throw new Error("No user");
        }
      } catch (_error) {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        setUser(null);
        if (!noSidebar) {
          router.replace("/auth/login");
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "token") checkAuth();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noSidebar]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUser(null);
    router.push("/");
  };

  const userDropdownItems = [
    { href: "/dashboard/profile", label: "Profile" },
    { href: "/dashboard/settings", label: "Settings" },
    { onClick: handleLogout, label: "Logout" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fb] flex items-center justify-center">
        <div className="flex items-center gap-3 text-dark">
          <span className="w-5 h-5 rounded-full border-2 border-gray-400 border-t-brand animate-spin" />
          <span className="text-sm font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  // Prevent protected content flash
  if (!noSidebar && !isLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#f7f8fb]">
      {noSidebar && (
        <Navbar
          isLoggedIn={isLoggedIn}
          user={user}
          loading={loading}
          handleLogout={handleLogout}
          userDropdownItems={userDropdownItems}
          homepageNavLinks={homepageNavLinks}
        />
      )}

      <div className="flex w-full">
        {!noSidebar && (
          <>
            <div className="hidden md:block flex-shrink-0">
              {sidebar ? (
                sidebar
              ) : (
                <Sidebar
                  isMobile={false}
                  isLoggedIn={isLoggedIn}
                  user={user}
                  currentPath={currentPath}
                  homepageLinks={homepageNavLinks}
                />
              )}
            </div>

            {/* Mobile top bar */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 bg-white/95 backdrop-blur border-b border-gray-400 px-4 flex items-center justify-between">
              <span className="font-semibold text-gray-900">Sprintly</span>
              <div className="flex items-center gap-4 text-sm font-medium">
                <button onClick={() => router.push('/dashboard/home')} className="text-gray-600">Home</button>
                <button onClick={() => router.push('/dashboard/applications')} className="text-gray-600">Apps</button>
                <button onClick={() => router.push('/dashboard/settings')} className="text-gray-600">Settings</button>
                <button onClick={handleLogout} className="text-dark">Logout</button>
              </div>
            </div>
          </>
        )}

        <main className={`flex-1 min-w-0 ${noSidebar ? "pt-16" : "md:ml-72 pt-14 md:pt-0"}`}>
          {children}
        </main>
      </div>
    </div>
  );
};

export default DefaultLayout;
