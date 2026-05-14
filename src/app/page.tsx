"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Globe,
  ExternalLink,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

interface Link {
  id: number;
  title: string;
  url: string;
  icon: string;
  group_id: number;
  order: number;
  clicks: number;
}

interface Group {
  id: number;
  name: string;
  order: number;
  links: Link[];
}

function LinkIcon({ icon }: { icon: string }) {
  // If icon is a URL (uploaded image), render an img tag
  if (icon.startsWith("/")) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={icon}
        alt=""
        width={36}
        height={36}
        className="w-9 h-9 object-cover"
      />
    );
  }

  // Fallback to Globe icon
  return <Globe size={18} className="text-oss-blue" strokeWidth={2} />;
}

async function trackClick(linkId: number) {
  try {
    await fetch("/api/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId }),
    });
  } catch {
    // Silent fail - don't block the user
  }
}

function handleLinkClick(link: Link) {
  trackClick(link.id);
  window.open(link.url, "_blank", "noopener,noreferrer");
}

function FloatingQR() {
  const siteUrl = "https://links.oss-online.org/";

  return (
    <div
      className="hidden sm:flex fixed top-1/2 -translate-y-1/2 z-50 items-center"
      style={{ left: "calc(75% + 7rem)", top: "60%", transform: "translate(-50%, -50%)" }}
    >
      <div className="bg-white rounded-2xl shadow-lg p-5 flex flex-col items-center gap-2">
        <QRCodeSVG
          value={siteUrl}
          size={200}
          bgColor="#ffffff"
          fgColor="#1e293b"
          level="M"
          includeMargin={false}
        />
        <span className="text-gray-500 text-xs font-medium">Scan to visit</span>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/groups")
      .then((res) => res.json())
      .then((data) => {
        setGroups(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-oss-blue flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-24 h-24 bg-white/20 rounded-full" />
          <div className="h-4 w-32 bg-white/20 rounded" />
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-oss-blue flex flex-col items-center px-4 py-8 sm:py-12 relative">
      <FloatingQR />
      {/* Profile Section */}
      <div className="w-full max-w-md flex flex-col items-center mb-8">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white p-2 shadow-lg mb-4">
          <Image
            src="https://www.oss-online.org/sites/default/files/inline-images/logo%20OSS.png"
            alt="OSS Logo"
            width={96}
            height={96}
            className="w-full h-full object-contain"
            priority
          />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-white text-center">
          Sahara and Sahel Observatory
        </h1>
        <p className="text-white/70 text-sm mt-1">
          Observatoire du Sahara et du Sahel
        </p>
      </div>

      {/* Groups & Links */}
      <div className="w-full max-w-md flex flex-col gap-6 flex-1">
        {groups.length === 0 ? (
          <div className="text-center text-white/50 py-12">
            <p className="text-lg">No links yet</p>
            <p className="text-sm mt-1">Check back soon</p>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.id} className="flex flex-col gap-2">
              <h2 className="text-white/80 text-sm font-semibold uppercase tracking-wider px-1 text-center">
                {group.name}
              </h2>
              <div className="flex flex-col gap-2">
                {group.links.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => handleLinkClick(link)}
                    className="flex items-center gap-3 bg-white rounded-xl px-4 py-3.5 text-left shadow-sm
                      hover:shadow-md hover:scale-[1.02] active:scale-[0.98]
                      transition-all duration-200 cursor-pointer w-full group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-oss-blue/10 flex items-center justify-center flex-shrink-0 group-hover:bg-oss-blue/20 transition-colors overflow-hidden">
                      <LinkIcon icon={link.icon} />
                    </div>
                    <span className="flex-1 text-gray-800 font-medium text-sm sm:text-base text-center">
                      {link.title}
                    </span>
                    <ExternalLink
                      size={16}
                      className="text-gray-400 group-hover:text-oss-blue transition-colors flex-shrink-0"
                    />
                  </button>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-8 pb-4 text-center">
        <p className="text-white/40 text-xs">
          &copy; {new Date().getFullYear()} Sahara and Sahel Observatory
        </p>
      </footer>
    </main>
  );
}
