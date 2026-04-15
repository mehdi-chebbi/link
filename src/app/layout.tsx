import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OSS - Sahara and Sahel Observatory",
  description:
    "Sahara and Sahel Observatory - Links and Resources",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-oss-bg antialiased">{children}</body>
    </html>
  );
}
