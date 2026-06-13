/// <reference lib="webworker" />

import { processPixels } from "@/lib/ai/process-core";
import type { WorkerMessage, WorkerRequest } from "@/lib/types";

const workerSelf = self as unknown as DedicatedWorkerGlobalScope;

function post(message: WorkerMessage) {
  workerSelf.postMessage(message);
}

workerSelf.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { width, height, buffer, options } = event.data;
  processPixels(
    width,
    height,
    new Uint8ClampedArray(buffer),
    options,
    (stage, progress, label) => post({ type: "progress", stage, progress, label })
  )
    .then((result) => {
      post({ type: "progress", stage: "mesh", progress: 0.88, label: "Finalizing mesh inputs" });
      workerSelf.postMessage(
        {
          type: "result",
          width: result.width,
          height: result.height,
          depth: result.depth.buffer,
          mask: result.mask.buffer,
          metrics: result.metrics,
          notes: result.notes
        },
        [result.depth.buffer, result.mask.buffer]
      );
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : "Image processing failed.";
      post({ type: "error", message });
    });
};
