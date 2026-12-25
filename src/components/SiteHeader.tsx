"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Diagnostic Lab", shortLabel: "Lab" },
  { href: "/evaluation", label: "Evaluation", shortLabel: "Eval" },
  { href: "/pilot", label: "5-Min Pilot", shortLabel: "Pilot" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[#e3e5e0] bg-white/95 backdrop-blur-[6px]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-2"
          aria-label="FaultLine Home"
        >
          {/* Single 28x28 integer-grid SVG symmetric around (14, 14) */}
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="block h-[26px] w-[26px] shrink-0 sm:h-[28px] sm:w-[28px]"
          >
            <rect x="0" y="0" width="28" height="28" rx="6" fill="#0d0e0d" />
            <path
              d="M6 10V6H10M18 6H22V10M22 18V22H18M10 22H6V18"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="butt"
              strokeLinejoin="miter"
            />
            <path
              d="M8 18L12 13L16 15L20 10"
              stroke="#e4f85b"
              strokeWidth="2"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
            <circle cx="14" cy="14" r="2" fill="#ffffff" />
          </svg>
          <span className="font-display text-[16px] sm:text-xl font-extrabold leading-none tracking-tight text-[#0d0e0d] whitespace-nowrap">
            FaultLine
          </span>
        </Link>

        <nav className="flex items-center gap-1 shrink-0" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-1.5 text-xs sm:px-3.5 sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#0d0e0d] text-white"
                    : "text-[#4b4e4a] hover:bg-[#f5f6f3] hover:text-[#0d0e0d]"
                }`}
              >
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
