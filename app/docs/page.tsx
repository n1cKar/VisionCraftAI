import type { Metadata } from "next";
import { Code2, Cpu, Download, HardDrive } from "lucide-react";
import { SectionShell } from "@/components/section-shell";
import { DOC_SECTIONS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Documentation"
};

const commands = [
  { icon: Code2, label: "Install", command: "npm install" },
  { icon: Cpu, label: "Develop", command: "npm run dev" },
  { icon: Download, label: "Build static output", command: "npm run build" },
  { icon: HardDrive, label: "Deploy", command: "Upload the out folder to static hosting" }
];

export default function DocsPage() {
  return (
    <>
      <SectionShell eyebrow="Documentation" title="Frontend-only deployment guide" className="pb-8">
        <div className="grid gap-4 lg:grid-cols-2">
          {DOC_SECTIONS.map((section) => (
            <article key={section.title} className="glass rounded-lg p-4 sm:p-5">
              <h2 className="text-lg font-semibold text-white">{section.title}</h2>
              <p className="mt-2 text-sm leading-6 text-white/64">{section.body}</p>
            </article>
          ))}
        </div>
      </SectionShell>

      <SectionShell eyebrow="Commands" title="Install, run, and export" className="pt-8">
        <div className="grid gap-4 md:grid-cols-2">
          {commands.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="glass rounded-lg p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-mint" />
                  <h2 className="text-lg font-semibold text-white">{item.label}</h2>
                </div>
                <code className="mt-4 block overflow-x-auto rounded-lg border border-white/10 bg-black/35 px-3 py-3 text-xs text-cyan sm:px-4 sm:text-sm">
                  {item.command}
                </code>
              </div>
            );
          })}
        </div>
      </SectionShell>
    </>
  );
}
