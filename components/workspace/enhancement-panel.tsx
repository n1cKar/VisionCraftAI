"use client";

import { Download, Sparkles, Wand2 } from "lucide-react";
import type { AIAnalysisResult, ProcessingOptions } from "@/lib/types";
import { downloadDataUrl } from "@/lib/utils";

function ToggleRow({
  label,
  checked,
  onChange
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-3 text-sm text-white/72">
      <span>{label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-mint" />
    </label>
  );
}

export function EnhancementPanel({
  options,
  result,
  onOptionsChange
}: {
  options: ProcessingOptions;
  result: AIAnalysisResult | null;
  onOptionsChange: (options: ProcessingOptions) => void;
}) {
  const update = <K extends keyof ProcessingOptions>(key: K, value: ProcessingOptions[K]) => {
    onOptionsChange({ ...options, [key]: value });
  };

  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan">Image Enhancement Tools</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Clean input assets</h2>
        </div>
        <Wand2 className="h-5 w-5 text-ember" />
      </div>

      <div className="mt-5 grid gap-2">
        <ToggleRow label="Background removal" checked={options.removeBackground} onChange={(value) => update("removeBackground", value)} />
        <ToggleRow label="Contrast enhancement" checked={options.enhanceImage} onChange={(value) => update("enhanceImage", value)} />
        <ToggleRow label="Basic 2x upscale" checked={options.upscaleImage} onChange={(value) => update("upscaleImage", value)} />
      </div>

      {result ? (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => downloadDataUrl(result.cutoutUrl, "visioncraft-background-removed.png")}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/8 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/14 sm:px-4 sm:text-sm"
          >
            <Sparkles className="h-4 w-4" />
            Cutout PNG
          </button>
          <button
            type="button"
            disabled={!result.upscaledUrl}
            onClick={() => result.upscaledUrl && downloadDataUrl(result.upscaledUrl, "visioncraft-upscaled.png")}
            className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/8 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/14 disabled:cursor-not-allowed disabled:opacity-45 sm:px-4 sm:text-sm"
          >
            <Download className="h-4 w-4" />
            Upscaled PNG
          </button>
        </div>
      ) : null}
    </section>
  );
}
