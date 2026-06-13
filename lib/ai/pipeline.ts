import type { AIAnalysisResult, ProcessingOptions, ProcessingProgress, UploadedImage, WorkerMessage } from "@/lib/types";
import { createProcessedImageUrls, depthToDataUrl, imageToSampleData, maskToDataUrl } from "@/lib/image-utils";
import type { CoreProcessResult } from "@/lib/ai/process-core";

async function createAnalysisResult(
  image: UploadedImage,
  options: ProcessingOptions,
  core: CoreProcessResult,
  onProgress: (progress: ProcessingProgress) => void
): Promise<AIAnalysisResult> {
  const depth = core.depth instanceof Float32Array ? core.depth : new Float32Array(core.depth);
  const mask = core.mask instanceof Float32Array ? core.mask : new Float32Array(core.mask);

  onProgress({ stage: "depth", progress: 0.92, label: "Rendering previews" });

  const depthMapUrl = depthToDataUrl(depth, core.width, core.height);
  const maskUrl = maskToDataUrl(mask, core.width, core.height);
  const processed = await createProcessedImageUrls(image.dataUrl, mask, core.width, core.height, options);

  return {
    depthWidth: core.width,
    depthHeight: core.height,
    depthValues: Array.from(depth),
    maskValues: Array.from(mask),
    depthMapUrl,
    maskUrl,
    cutoutUrl: processed.cutoutUrl,
    enhancedUrl: processed.enhancedUrl,
    upscaledUrl: processed.upscaledUrl,
    textureUrl: processed.textureUrl,
    metrics: core.metrics,
    notes: core.notes
  };
}

function createVisionWorker() {
  try {
    return new Worker(new URL("./vision-worker.ts", import.meta.url), { type: "module" });
  } catch {
    return null;
  }
}

async function runLocalPipeline(
  image: UploadedImage,
  options: ProcessingOptions,
  sample: Awaited<ReturnType<typeof imageToSampleData>>,
  onProgress: (progress: ProcessingProgress) => void
) {
  onProgress({ stage: "analyzing", progress: 0.16, label: "Processing locally in this browser" });
  const { processPixels } = await import("@/lib/ai/process-core");
  const core = await processPixels(
    sample.width,
    sample.height,
    new Uint8ClampedArray(sample.imageData.data),
    { smoothing: options.smoothing },
    (stage, progress, label) => onProgress({ stage, progress, label })
  );

  return createAnalysisResult(image, options, core, onProgress);
}

async function runWorkerPipeline(
  image: UploadedImage,
  options: ProcessingOptions,
  sample: Awaited<ReturnType<typeof imageToSampleData>>,
  worker: Worker,
  onProgress: (progress: ProcessingProgress) => void
) {
  try {
    const core = await new Promise<CoreProcessResult>((resolve, reject) => {
      worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
        const message = event.data;

        if (message.type === "progress") {
          onProgress({
            stage: message.stage,
            progress: message.progress,
            label: message.label
          });
          return;
        }

        if (message.type === "error") {
          reject(new Error(message.message));
          return;
        }

        resolve({
          width: message.width,
          height: message.height,
          depth: new Float32Array(message.depth),
          mask: new Float32Array(message.mask),
          metrics: message.metrics,
          notes: message.notes
        });
      };

      worker.onerror = () => reject(new Error("The browser worker could not process this image."));
      worker.postMessage({
        type: "process",
        width: sample.width,
        height: sample.height,
        buffer: sample.imageData.data.buffer,
        options: {
          smoothing: options.smoothing
        }
      });
    });

    return createAnalysisResult(image, options, core, onProgress);
  } finally {
    worker.terminate();
  }
}

export async function runVisionPipeline(
  image: UploadedImage,
  options: ProcessingOptions,
  onProgress: (progress: ProcessingProgress) => void
): Promise<AIAnalysisResult> {
  onProgress({ stage: "loading", progress: 0.03, label: "Preparing image" });
  const sample = await imageToSampleData(image.dataUrl, options.resolution);
  const worker = createVisionWorker();

  if (!worker) {
    const result = await runLocalPipeline(image, options, sample, onProgress);
    onProgress({ stage: "ready", progress: 1, label: "Ready" });
    return result;
  }

  try {
    const result = await runWorkerPipeline(image, options, sample, worker, onProgress);
    onProgress({ stage: "ready", progress: 1, label: "Ready" });
    return result;
  } catch (error) {
    console.warn("VisionCraft AI worker unavailable, falling back to local processing.", error);
    const result = await runLocalPipeline(image, options, sample, onProgress);
    onProgress({ stage: "ready", progress: 1, label: "Ready" });
    return result;
  }
}
