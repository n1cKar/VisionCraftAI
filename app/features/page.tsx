import type { Metadata } from "next";
import { SectionShell } from "@/components/section-shell";
import { FEATURE_CARDS, PIPELINE_STEPS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Features"
};

export default function FeaturesPage() {
  return (
    <>
      <SectionShell eyebrow="Features" title="Everything runs inside the browser" className="pb-8">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {FEATURE_CARDS.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="glass rounded-lg p-4 sm:p-5">
                <Icon className="h-5 w-5 text-cyan" />
                <h2 className="mt-4 text-lg font-semibold text-white">{feature.title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/62">{feature.text}</p>
              </article>
            );
          })}
        </div>
      </SectionShell>

      <SectionShell eyebrow="Flow" title="From pixels to downloadable geometry" className="pt-8">
        <div className="grid gap-3">
          {PIPELINE_STEPS.map((step, index) => (
            <div key={step} className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-[80px_1fr]">
              <span className="text-sm font-semibold text-ember">Step {index + 1}</span>
              <span className="text-white/76">{step}</span>
            </div>
          ))}
        </div>
      </SectionShell>
    </>
  );
}
