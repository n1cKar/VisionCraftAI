import type { Metadata } from "next";
import { BadgeCheck, Box, Cpu, Shield } from "lucide-react";
import { SectionShell } from "@/components/section-shell";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "About"
};

const principles = [
  {
    icon: Shield,
    title: "Private by design",
    body: "Images remain in the browser. Local projects stay in browser storage."
  },
  {
    icon: Cpu,
    title: "Open-source stack",
    body: "Next.js, TypeScript, Tailwind CSS, Three.js, React Three Fiber, TensorFlow.js, and ONNX Runtime Web."
  },
  {
    icon: Box,
    title: "Static hosting",
    body: "The generated site can be hosted without any backend, database, or paid infrastructure."
  },
  {
    icon: BadgeCheck,
    title: "MVP clarity",
    body: "The output is a simple low-poly mesh suitable for previews, prototypes, and experimentation."
  }
];

export default function AboutPage() {
  return (
    <SectionShell eyebrow="About" title={BRAND.name}>
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass rounded-lg p-4 sm:p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan">{BRAND.developer}</p>
          <p className="mt-5 text-xl font-semibold leading-snug text-white sm:text-2xl">{BRAND.tagline}</p>
          <p className="mt-5 text-sm leading-7 text-white/65">
            VisionCraft AI is a browser-native experiment in accessible image-to-3D conversion. It uses local analysis,
            generated depth maps, and Three.js previews to turn a flat image into a downloadable 3D asset without adding
            backend complexity.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {principles.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="glass rounded-lg p-4 sm:p-5">
                <Icon className="h-5 w-5 text-ember" />
                <h2 className="mt-4 text-lg font-semibold text-white">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-white/62">{item.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}
