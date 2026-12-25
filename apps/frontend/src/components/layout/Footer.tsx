import React from "react";
import Link from "next/link";
import Image from "next/image";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-400 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center">
              <Image
                src="/images/logo.png"
                alt="Sprintly"
                width={110}
                height={30}
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-sm text-dark max-w-sm">
              Upload your CV once. We find matching jobs, tailor your documents,
              and take you to the official application portal.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-gray-600">
            <Link href="/#features" className="hover:text-gray-900">
              Features
            </Link>
            <Link href="/auth/login" className="hover:text-gray-900">
              Log in
            </Link>
            <Link href="/auth/register" className="hover:text-gray-900">
              Get started
            </Link>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-400 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-dark">
          <p>© {currentYear} Sprintly. All rights reserved.</p>
          <p>Built for faster, smarter job applications.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
