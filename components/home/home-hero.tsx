"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import { BRAND, SECURITY_POINTS } from "@/lib/constants";

const HeroScene = dynamic(() => import("./hero-scene"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-grid opacity-30" />
});

export function HomeHero() {
  return (
    <section className="relative min-h-[calc(100svh-3.5rem)] overflow-hidden border-b border-white/10 lg:min-h-[calc(100vh-4rem)]">
      <div className="absolute inset-0 bg-grid opacity-45" />
      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-cyan/10 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 lg:block">
        <HeroScene />
      </div>

      <div className="relative mx-auto grid min-h-[calc(100svh-3.5rem)] max-w-7xl content-center gap-7 px-3 py-10 sm:px-6 sm:py-16 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1fr_0.86fr] lg:gap-10 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-lg border border-cyan/25 bg-cyan/10 px-3 py-2 text-xs text-cyan sm:text-sm">
            <Sparkles className="h-4 w-4" />
            <span className="truncate">{BRAND.developer}</span>
          </div>
          <h1 className="text-balance text-4xl font-semibold leading-tight text-white sm:text-6xl lg:text-7xl">
            {BRAND.name}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/72 sm:text-xl sm:leading-8">{BRAND.tagline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/workspace"
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mint"
            >
              <Sparkles className="h-4 w-4" />
              Open Generator
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/docs"
              className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/14"
            >
              <Download className="h-4 w-4" />
              Deployment Guide
            </Link>
          </div>

          <div className="mt-7 grid max-w-3xl grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:mt-9 sm:grid-cols-3 sm:gap-3">
            {SECURITY_POINTS.map((point) => {
              const Icon = point.icon;
              return (
                <div key={point.label} className="glass flex items-center gap-2 rounded-lg px-3 py-3 text-sm text-white/76">
                  <Icon className="h-4 w-4 shrink-0 text-mint" />
                  <span className="truncate">{point.label}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        <div className="relative h-[240px] sm:h-[340px] lg:hidden">
          <HeroScene />
        </div>
      </div>
    </section>
  );
}
