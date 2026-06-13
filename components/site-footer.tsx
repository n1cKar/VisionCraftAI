import Link from "next/link";
import { Github, ShieldCheck } from "lucide-react";
import { BRAND, NAV_ITEMS } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/25">
      <div className="mx-auto grid max-w-7xl gap-6 px-3 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1fr_auto] lg:gap-8 lg:px-8">
        <div>
          <p className="text-lg font-semibold text-white">{BRAND.name}</p>
          <p className="mt-2 max-w-xl text-sm text-white/62">{BRAND.tagline}</p>
          <p className="mt-3 text-sm text-cyan">{BRAND.developer}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm text-white/58 lg:justify-end">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-md px-2 py-1 hover:bg-white/8 hover:text-white">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="border-t border-white/10 px-3 py-4 text-center text-xs text-white/45">
        <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-2">
          <ShieldCheck className="h-4 w-4 text-mint" />
          Frontend-only, open-source stack, local browser processing.
          <Github className="h-4 w-4 text-white/50" />
        </span>
      </div>
    </footer>
  );
}
