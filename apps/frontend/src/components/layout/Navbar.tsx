import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { Icon } from "@sprintly/ui";

type User = { first_name: string; last_name: string };
type HomepageLink = { href: string; label: string; icon?: any };
type UserDropdownItem = { href?: string; onClick?: () => void; label: string };

type NavbarProps = {
  isLoggedIn: boolean;
  user: User | null;
  loading: boolean;
  handleLogout: () => void;
  userDropdownItems: UserDropdownItem[];
  homepageNavLinks: HomepageLink[];
};

const Navbar = ({
  isLoggedIn,
  user,
  loading,
  handleLogout,
  userDropdownItems,
  homepageNavLinks,
}: NavbarProps) => {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (loading) {
    return (
      <nav className="bg-white/90 backdrop-blur w-full fixed top-0 left-0 z-50 border-b border-gray-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="animate-pulse bg-gray-400/50 h-8 w-32 rounded" />
          <div className="animate-pulse bg-gray-400/50 h-8 w-20 rounded" />
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white/90 backdrop-blur w-full fixed top-0 left-0 z-50 border-b border-gray-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link href={isLoggedIn ? "/dashboard/home" : "/"} className="flex items-center">
            <Image src="/images/logo.png" alt="Sprintly" width={140} height={36} className="h-9 w-auto" priority />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {router.pathname === "/" && (
              <div className="flex items-center gap-6">
                {homepageNavLinks.map((link) => (
                  <Link key={link.label} href={link.href} className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                    {link.label}
                  </Link>
                ))}
              </div>
            )}

            {isLoggedIn && user ? (
              <div className="flex items-center gap-3">
                <Link href="/dashboard/home" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2">
                  Dashboard
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 rounded-full border border-gray-400 bg-white px-2 py-1.5 hover:border-gray-300 transition-colors">
                    <span className="w-7 h-7 rounded-full bg-brand-soft text-brand flex items-center justify-center text-xs font-semibold">
                      {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
                    </span>
                    <span className="text-sm font-medium text-gray-800 pr-1">{user.first_name}</span>
                    <Icon type="keyboard_arrow_down" size="xs" className="text-dark" />
                  </button>
                  <div className="absolute right-0 mt-2 w-44 rounded-xl border border-gray-400 bg-white shadow-lg py-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    {userDropdownItems.map((item) =>
                      item.href ? (
                        <Link key={item.label} href={item.href} className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          {item.label}
                        </Link>
                      ) : (
                        <button key={item.label} onClick={item.onClick} className="block w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                          {item.label}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/auth/login" className="text-sm font-medium text-gray-700 hover:text-gray-900 px-3 py-2">
                  Log in
                </Link>
                <Link href="/auth/register" className="inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark transition-colors shadow-sm">
                  Get started
                </Link>
              </div>
            )}
          </div>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2 rounded-md text-gray-600 hover:bg-gray-50" aria-label="Toggle menu">
            <Icon type={mobileMenuOpen ? "close" : "menu"} size="md" />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-400 py-3 space-y-1">
            {router.pathname === "/" && homepageNavLinks.map((link) => (
              <Link key={link.label} href={link.href} onClick={() => setMobileMenuOpen(false)} className="block px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50">
                {link.label}
              </Link>
            ))}
            {isLoggedIn && user ? (
              <>
                <Link href="/dashboard/home" onClick={() => setMobileMenuOpen(false)} className="block px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50">Dashboard</Link>
                <Link href="/dashboard/profile" onClick={() => setMobileMenuOpen(false)} className="block px-2 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50">Profile</Link>
                <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="block w-full text-left px-2 py-2 text-sm font-medium text-red-600 rounded-md hover:bg-red-50">Log out</button>
              </>
            ) : (
              <div className="flex gap-2 pt-2 px-2">
                <Link href="/auth/login" className="flex-1 text-center rounded-lg border border-gray-400 px-4 py-2 text-sm font-medium text-gray-700">Log in</Link>
                <Link href="/auth/register" className="flex-1 text-center rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Get started</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
