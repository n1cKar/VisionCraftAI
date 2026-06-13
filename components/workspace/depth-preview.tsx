"use client";

import { Image, ScanLine } from "lucide-react";
import type { AIAnalysisResult, UploadedImage } from "@/lib/types";
import { BeforeAfterSlider } from "./before-after-slider";

export function DepthPreview({
  image,
  result
}: {
  image: UploadedImage | null;
  result: AIAnalysisResult | null;
}) {
  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan">Depth Map Preview</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Generated maps</h2>
        </div>
        <ScanLine className="h-5 w-5 text-mint" />
      </div>

      {image && result ? (
        <div className="mt-4 grid min-w-0 gap-4 lg:mt-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(260px,0.9fr)]">
          <BeforeAfterSlider before={image.dataUrl} after={result.cutoutUrl} beforeLabel="Original" afterLabel="Cutout" />
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-1 lg:gap-4">
            <div className="overflow-hidden rounded-lg border border-white/10 bg-black/30">
              <img src={result.depthMapUrl} alt="Depth map" className="aspect-[4/3] w-full object-contain" />
              <p className="border-t border-white/10 px-3 py-2 text-sm text-white/62">Depth map</p>
            </div>
            <div className="overflow-hidden rounded-lg border border-white/10 bg-black/30">
              <img src={result.maskUrl} alt="Foreground mask" className="aspect-[4/3] w-full object-contain" />
              <p className="border-t border-white/10 px-3 py-2 text-sm text-white/62">Foreground mask</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 grid min-h-[200px] place-items-center rounded-lg border border-white/10 bg-white/[0.04] p-4 text-center sm:mt-5 sm:min-h-[260px]">
          <div>
            <Image className="mx-auto h-9 w-9 text-white/35" />
            <p className="mt-3 text-sm text-white/56">Process an image to preview the generated depth map.</p>
          </div>
        </div>
      )}
    </section>
  );
}
