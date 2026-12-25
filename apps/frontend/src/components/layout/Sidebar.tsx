import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { Icon, IconType } from "@sprintly/ui";

type CandidateMenuItem = { icon: IconType; label: string; href: string };
const candidateMenuItems: CandidateMenuItem[] = [
  { icon: "home", label: "Home", href: "/dashboard/home" },
  { icon: "description", label: "Applications", href: "/dashboard/applications" },
  { icon: "person", label: "Profile", href: "/dashboard/profile" },
  { icon: "settings", label: "Settings", href: "/dashboard/settings" },
];

type User = { first_name: string; last_name: string };
type HomepageLink = { href: string; label: string; icon?: IconType };

type SidebarProps = {
  isMobile?: boolean;
  onClose?: () => void;
  isLoggedIn?: boolean;
  user?: User | null;
  currentPath?: string;
  homepageLinks?: HomepageLink[];
};

const Sidebar = ({
  isMobile = false,
  onClose = () => {},
  isLoggedIn = false,
  user = null,
  currentPath: currentPathProp,
  homepageLinks = [],
}: SidebarProps) => {
  const router = useRouter();
  const currentPath = currentPathProp || router.pathname;

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/auth/login");
  };

  const mainNavLinks = isLoggedIn && currentPath?.startsWith("/dashboard") ? candidateMenuItems : homepageLinks;

  return (
    <aside
      className={`bg-white border-r border-gray-400 flex flex-col ${
        isMobile ? "h-full w-full" : "fixed h-screen top-0 left-0 z-50 w-72"
      }`}
    >
      <div className="h-16 px-5 flex items-center border-b border-gray-400">
        <Link href="/" className="flex items-center">
          <Image src="/images/logo.png" alt="Sprintly" width={120} height={32} className="h-8 w-auto" priority />
        </Link>
      </div>

      <div className="px-3 py-5 flex-1">
        <p className="px-3 mb-2 text-[11px] font-semibold tracking-wider text-dark uppercase">Workspace</p>
        <nav>
          <ul className="space-y-1">
            {mainNavLinks.map((item) => {
              const active = currentPath === item.href;
              return (
                <li key={item.label}>
                  <Link
                    href={item.href || "#"}
                    onClick={() => { if (isMobile) onClose(); }}
                    className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active ? "bg-brand-soft text-brand" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    {item.icon && (
                      <Icon type={item.icon} size="md" className={`flex-shrink-0 ${active ? "text-brand" : "text-dark group-hover:text-gray-600"}`} />
                    )}
                    <span className="whitespace-nowrap">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {user && (
        <div className="p-4 border-t border-gray-400">
          <div className="flex items-center gap-3 rounded-xl p-2">
            <div className="w-9 h-9 rounded-full bg-brand-soft text-brand flex items-center justify-center text-sm font-semibold flex-shrink-0">
              {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.first_name} {user.last_name}</p>
              <button onClick={handleLogout} className="text-xs text-dark hover:text-red-600 transition-colors">Log out</button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
