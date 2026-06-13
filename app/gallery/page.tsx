import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionShell } from "@/components/section-shell";
import { DEMO_IMAGES } from "@/lib/demo";

export const metadata: Metadata = {
  title: "Gallery"
};

export default function GalleryPage() {
  return (
    <SectionShell eyebrow="Gallery" title="Demo images and generated-asset concepts">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {DEMO_IMAGES.map((image) => (
          <article key={image.id} className="glass overflow-hidden rounded-lg">
            <img src={image.dataUrl} alt={image.title} className="aspect-[4/3] w-full object-cover" />
            <div className="p-5">
              <h2 className="text-lg font-semibold text-white">{image.title}</h2>
              <p className="mt-2 text-sm leading-6 text-white/62">{image.prompt}</p>
              <Link
                href={`/workspace?demo=${image.id}`}
                className="focus-ring mt-4 inline-flex items-center gap-2 rounded-lg border border-white/12 bg-white/8 px-4 py-2 text-sm font-semibold text-white hover:bg-white/14"
              >
                Try this input
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </SectionShell>
  );
}
