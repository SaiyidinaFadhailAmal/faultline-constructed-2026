import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

export const metadata: Metadata = {
  title: "FaultLine — Beyond-the-Right-Answer Diagnostic Lab",
  description:
    "X-raying hidden misconceptions behind right and wrong answers via upstream prerequisite graphs, visual counterexamples, and a deterministic 0.0% answer-leak firewall. Built for ConstructEd 2026.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Martian+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-[#0d0e0d]">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-[#e3e5e0] bg-white py-6">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6 text-xs text-[#666964]">
            <span className="font-semibold text-[#0d0e0d]">
              <span className="font-display font-extrabold">FaultLine</span>{" "}
              <span className="font-normal text-[#666964]">· ConstructEd 2026</span>
            </span>
            <span className="font-mono text-[10.5px]">
              Deterministic Core · 28-Node DAG · 0.0% Answer-Leak Firewall
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
