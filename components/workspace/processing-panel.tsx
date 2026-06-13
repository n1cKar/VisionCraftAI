"use client";

import { Cpu, Play, RotateCcw } from "lucide-react";
import type { ProcessingOptions, ProcessingProgress } from "@/lib/types";

const defaultOptions: ProcessingOptions = {
  resolution: 120,
  depthScale: 1.25,
  smoothing: 2,
  invertDepth: false,
  lowPoly: true,
  reconstructionMode: "smart",
  removeBackground: true,
  enhanceImage: true,
  upscaleImage: false
};

export { defaultOptions };

function Toggle({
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
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-cyan"
      />
    </label>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step,
  onChange
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex items-center justify-between gap-4 text-sm text-white/70">
        {label}
        <span className="font-mono text-xs text-cyan">{value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="range-slider mt-3"
      />
    </label>
  );
}

const modeOptions: { value: NonNullable<ProcessingOptions["reconstructionMode"]>; label: string }[] = [
  { value: "smart", label: "Smart" },
  { value: "box", label: "Box" },
  { value: "solid", label: "Solid" },
  { value: "relief", label: "Relief" }
];

export function ProcessingPanel({
  options,
  progress,
  busy,
  disabled,
  onOptionsChange,
  onProcess
}: {
  options: ProcessingOptions;
  progress: ProcessingProgress;
  busy: boolean;
  disabled: boolean;
  onOptionsChange: (options: ProcessingOptions) => void;
  onProcess: () => void;
}) {
  const update = <K extends keyof ProcessingOptions>(key: K, value: ProcessingOptions[K]) => {
    onOptionsChange({ ...options, [key]: value });
  };

  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan">AI Processing Panel</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Depth pipeline</h2>
        </div>
        <Cpu className="h-5 w-5 text-mint" />
      </div>

      <div className="mt-5 grid gap-5">
        <div>
          <span className="text-sm text-white/70">Reconstruction mode</span>
          <div className="mt-3 grid grid-cols-2 rounded-lg border border-white/10 bg-white/[0.04] p-1 min-[420px]:grid-cols-4">
            {modeOptions.map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => update("reconstructionMode", mode.value)}
                className={`focus-ring rounded-md px-2 py-2 text-xs font-semibold transition sm:text-sm ${
                  (options.reconstructionMode ?? "smart") === mode.value
                    ? "bg-cyan text-ink"
                    : "text-white/62 hover:bg-white/8 hover:text-white"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
        <RangeControl
          label="Analysis resolution"
          min={48}
          max={160}
          step={8}
          value={options.resolution}
          onChange={(value) => update("resolution", value)}
        />
        <RangeControl
          label="Depth scale"
          min={0.25}
          max={3}
          step={0.05}
          value={Number(options.depthScale.toFixed(2))}
          onChange={(value) => update("depthScale", value)}
        />
        <RangeControl
          label="Smoothing"
          min={0}
          max={5}
          step={1}
          value={options.smoothing}
          onChange={(value) => update("smoothing", value)}
        />
      </div>

      <div className="mt-5 grid gap-2 min-[420px]:grid-cols-2">
        <Toggle label="Invert depth" checked={options.invertDepth} onChange={(value) => update("invertDepth", value)} />
        <Toggle label="Low-poly mesh" checked={options.lowPoly} onChange={(value) => update("lowPoly", value)} />
      </div>

      <div className="mt-5 rounded-lg border border-white/10 bg-black/25 p-4">
        <div className="mb-3 flex items-center justify-between gap-3 text-sm">
          <span className="text-white/70">{progress.label}</span>
          <span className="font-mono text-cyan">{Math.round(progress.progress * 100)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-md bg-white/10">
          <div className="h-full rounded-md bg-gradient-to-r from-cyan via-mint to-ember transition-all" style={{ width: `${progress.progress * 100}%` }} />
        </div>
      </div>

      <div className="mt-5 grid gap-3 min-[420px]:grid-cols-2">
        <button
          type="button"
          disabled={disabled || busy}
          onClick={onProcess}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mint disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Play className="h-4 w-4" />
          {busy ? "Processing" : "Process Image"}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onOptionsChange(defaultOptions)}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/8 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/14 disabled:opacity-50"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </button>
      </div>
    </section>
  );
}
