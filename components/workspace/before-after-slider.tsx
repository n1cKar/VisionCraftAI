"use client";

import { useState } from "react";

export function BeforeAfterSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After"
}: {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [position, setPosition] = useState(52);

  return (
    <div className="relative overflow-hidden rounded-lg border border-white/10 bg-black/30">
      <div className="relative aspect-[4/3] min-h-[220px] w-full select-none sm:min-h-0">
        <img src={before} alt={beforeLabel} className="absolute inset-0 h-full w-full object-contain" draggable={false} />
        <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
          <img src={after} alt={afterLabel} className="h-full w-full max-w-none object-contain" draggable={false} />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-white shadow-lg" style={{ left: `${position}%` }} />
        <div className="absolute left-2 top-2 rounded-md bg-black/55 px-2 py-1 text-[0.68rem] text-white sm:left-3 sm:top-3 sm:text-xs">{afterLabel}</div>
        <div className="absolute right-2 top-2 rounded-md bg-black/55 px-2 py-1 text-[0.68rem] text-white sm:right-3 sm:top-3 sm:text-xs">{beforeLabel}</div>
      </div>
      <input
        aria-label="Compare before and after"
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        className="range-slider absolute inset-x-3 bottom-3 w-[calc(100%-1.5rem)] sm:inset-x-4 sm:bottom-4 sm:w-[calc(100%-2rem)]"
      />
    </div>
  );
}
