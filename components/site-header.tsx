"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Box, Menu, X } from "lucide-react";
import { useState } from "react";
import { BRAND, NAV_ITEMS } from "@/lib/constants";
import { cx } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#07090f]/78 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-3 sm:h-16 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-cyan/35 bg-cyan/10 shadow-glow sm:h-10 sm:w-10">
            <Box className="h-5 w-5 text-cyan" />
          </span>
          <span className="min-w-0 max-w-[170px] sm:max-w-none">
            <span className="block truncate text-sm font-semibold text-white">{BRAND.name}</span>
            <span className="block truncate text-xs text-white/55 max-[360px]:hidden">{BRAND.developer}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cx(
                  "focus-ring rounded-md px-3 py-2 text-sm text-white/68 transition hover:bg-white/8 hover:text-white",
                  active && "bg-white/10 text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <Link
            href="/workspace"
            className="focus-ring inline-flex items-center gap-2 rounded-lg bg-cyan px-4 py-2 text-sm font-semibold text-ink transition hover:bg-mint"
          >
            <Box className="h-4 w-4" />
            Generate
          </Link>
        </div>

        <button
          type="button"
          className="focus-ring grid h-10 w-10 place-items-center rounded-lg border border-white/12 bg-white/8 text-white lg:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="max-h-[calc(100vh-3.5rem)] overflow-y-auto border-t border-white/10 bg-[#07090f]/95 px-3 py-4 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="focus-ring rounded-lg px-3 py-3 text-sm text-white/75 hover:bg-white/8 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2">
              <ThemeToggle />
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
