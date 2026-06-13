import Link from "next/link";
import { ArrowRight, Layers3, Sparkles } from "lucide-react";
import { HomeHero } from "@/components/home/home-hero";
import { SectionShell } from "@/components/section-shell";
import { BRAND, FEATURE_CARDS, PIPELINE_STEPS } from "@/lib/constants";
import { DEMO_IMAGES } from "@/lib/demo";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <SectionShell eyebrow="MVP Pipeline" title="Image to mesh in one local browser session">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((step, index) => (
            <div key={step} className="glass rounded-lg p-4 sm:p-5">
              <p className="text-sm font-semibold text-cyan">0{index + 1}</p>
              <p className="mt-3 text-lg font-semibold text-white">{step}</p>
            </div>
          ))}
        </div>
      </SectionShell>

      <SectionShell eyebrow="Open Stack" title="Built for free static hosting" className="pt-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FEATURE_CARDS.slice(0, 8).map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="glass rounded-lg p-4 transition hover:-translate-y-1 hover:border-cyan/35 sm:p-5">
                <Icon className="h-5 w-5 text-cyan" />
                <h3 className="mt-4 text-lg font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/62">{feature.text}</p>
              </div>
            );
          })}
        </div>
      </SectionShell>

      <SectionShell eyebrow="Examples" title="Demo inputs ready for the generator" className="pt-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_IMAGES.map((image) => (
            <Link
              key={image.id}
              href={`/workspace?demo=${image.id}`}
              className="group glass overflow-hidden rounded-lg transition hover:-translate-y-1 hover:border-mint/40"
            >
              <img src={image.dataUrl} alt={image.title} className="aspect-[4/3] w-full object-cover" />
              <div className="p-4">
                <p className="font-semibold text-white">{image.title}</p>
                <p className="mt-1 text-sm text-white/58">{image.prompt}</p>
              </div>
            </Link>
          ))}
        </div>
      </SectionShell>

      <section className="border-t border-white/10 bg-white/[0.03]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-3 py-10 sm:px-6 sm:py-14 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-ember">{BRAND.developer}</p>
            <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">{BRAND.name}</h2>
            <p className="mt-2 text-white/62">{BRAND.tagline}</p>
          </div>
          <Link
            href="/workspace"
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-mint px-5 py-3 text-sm font-semibold text-ink transition hover:bg-cyan"
          >
            <Layers3 className="h-4 w-4" />
            Start Creating
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
