import { Activity, Box, Clock, Grid2X2 } from "lucide-react";
import type { AIAnalysisResult, MeshData } from "@/lib/types";

export function ModelStats({
  result,
  mesh
}: {
  result: AIAnalysisResult | null;
  mesh: MeshData | null;
}) {
  const stats = [
    { icon: Box, label: "Mode", value: mesh?.stats.mode ?? "--" },
    { icon: Box, label: "Vertices", value: mesh ? mesh.stats.vertices.toLocaleString() : "--" },
    { icon: Grid2X2, label: "Faces", value: mesh ? mesh.stats.faces.toLocaleString() : "--" },
    { icon: Activity, label: "Depth range", value: mesh ? mesh.stats.depthRange : "--" },
    { icon: Clock, label: "AI time", value: result ? `${result.metrics.processingMs} ms` : "--" }
  ];

  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 xl:grid-cols-5">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className="min-w-0 rounded-lg border border-white/10 bg-white/[0.04] p-3 sm:p-4">
            <div className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.14em] text-white/45 sm:text-xs sm:tracking-[0.18em]">
              <Icon className="h-4 w-4 text-cyan" />
              {item.label}
            </div>
            <p className="mt-2 break-words text-xl font-semibold text-white sm:text-2xl">{item.value}</p>
          </div>
        );
      })}
    </div>
  );
}
