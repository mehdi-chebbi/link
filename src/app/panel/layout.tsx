"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

export default function PanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Don't check on login page
    if (pathname === "/panel/login") {
      setIsLoading(false);
      return;
    }

    // The middleware handles auth redirect, so if we're here we're likely authenticated
    // Just verify with a simple fetch
    fetch("/api/groups")
      .then((res) => {
        setIsLoading(false);
      })
      .catch(() => {
        setIsLoading(false);
        router.push("/panel/login");
      });
  }, [pathname, router]);

  if (pathname === "/panel/login") {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-oss-bg flex items-center justify-center">
        <div className="animate-pulse text-oss-blue">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-oss-bg flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <a
              href="/panel"
              className="text-oss-blue font-bold text-lg hover:text-oss-blue-dark transition-colors"
            >
              OSS Link Hub
            </a>
            <span className="text-gray-300 hidden sm:inline">|</span>
            <span className="text-gray-500 text-sm hidden sm:inline">
              Admin Panel
            </span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-oss-blue text-sm transition-colors"
            >
              View Page
            </a>
            <button
              onClick={async () => {
                await fetch("/api/auth", { method: "DELETE" });
                router.push("/panel/login");
              }}
              className="text-gray-500 hover:text-red-500 text-sm transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        {children}
      </main>
    </div>
  );
}
