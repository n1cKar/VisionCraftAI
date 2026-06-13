"use client";

import { Box, Download, FileArchive, ImageDown, Loader2 } from "lucide-react";
import { useState } from "react";
import type { AIAnalysisResult, MeshData } from "@/lib/types";
import { downloadGlb, downloadObj } from "@/lib/exporters";
import { downloadDataUrl, safeProjectName } from "@/lib/utils";

export function ExportPanel({
  mesh,
  result,
  imageName
}: {
  mesh: MeshData | null;
  result: AIAnalysisResult | null;
  imageName: string;
}) {
  const [glbBusy, setGlbBusy] = useState(false);
  const disabled = !mesh || !result;
  const fileBase = safeProjectName(imageName || "visioncraft-model");

  const handleGlb = async () => {
    if (!mesh) return;
    setGlbBusy(true);
    try {
      await downloadGlb(mesh, fileBase, result?.textureUrl);
    } finally {
      setGlbBusy(false);
    }
  };

  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan">Export Panel</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Download assets</h2>
        </div>
        <Download className="h-5 w-5 text-mint" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={() => mesh && downloadObj(mesh, fileBase)}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-cyan px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mint disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Box className="h-4 w-4" />
          OBJ
        </button>
        <button
          type="button"
          disabled={disabled || glbBusy}
          onClick={() => void handleGlb()}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg bg-mint px-4 py-3 text-sm font-semibold text-ink transition hover:bg-cyan disabled:cursor-not-allowed disabled:opacity-45"
        >
          {glbBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileArchive className="h-4 w-4" />}
          GLB
        </button>
        <button
          type="button"
          disabled={!result}
          onClick={() => result && downloadDataUrl(result.depthMapUrl, `${fileBase}-depth-map.png`)}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/8 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/14 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ImageDown className="h-4 w-4" />
          Depth Map
        </button>
        <button
          type="button"
          disabled={!result}
          onClick={() => result && downloadDataUrl(result.textureUrl, `${fileBase}-texture.png`)}
          className="focus-ring inline-flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/8 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/14 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ImageDown className="h-4 w-4" />
          Texture
        </button>
      </div>
    </section>
  );
}
