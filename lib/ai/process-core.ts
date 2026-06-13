import * as tf from "@tensorflow/tfjs";
import type { AIAnalysisResult, ProcessingStage, ProcessingOptions } from "@/lib/types";

export type CoreProcessResult = {
  width: number;
  height: number;
  depth: Float32Array<ArrayBufferLike>;
  mask: Float32Array<ArrayBufferLike>;
  metrics: AIAnalysisResult["metrics"];
  notes: string[];
};

export type CoreProcessOptions = Pick<ProcessingOptions, "smoothing">;

type ProgressCallback = (stage: ProcessingStage, progress: number, label: string) => void;

function normalize(values: Float32Array<ArrayBufferLike>) {
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < values.length; i += 1) {
    min = Math.min(min, values[i]);
    max = Math.max(max, values[i]);
  }
  const range = max - min || 1;
  for (let i = 0; i < values.length; i += 1) {
    values[i] = (values[i] - min) / range;
  }
  return { min, max, range };
}

function smoothStep(edge0: number, edge1: number, value: number) {
  const x = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return x * x * (3 - 2 * x);
}

function boxBlur(values: Float32Array<ArrayBufferLike>, width: number, height: number, passes: number) {
  let source: Float32Array<ArrayBufferLike> = values;
  let target: Float32Array<ArrayBufferLike> = new Float32Array(values.length);

  for (let pass = 0; pass < passes; pass += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        let sum = 0;
        let count = 0;
        for (let oy = -1; oy <= 1; oy += 1) {
          const sy = Math.min(height - 1, Math.max(0, y + oy));
          for (let ox = -1; ox <= 1; ox += 1) {
            const sx = Math.min(width - 1, Math.max(0, x + ox));
            sum += source[sy * width + sx];
            count += 1;
          }
        }
        target[y * width + x] = sum / count;
      }
    }
    const swap = source;
    source = target;
    target = swap;
  }

  return source;
}

export async function processPixels(
  width: number,
  height: number,
  rgba: Uint8ClampedArray<ArrayBufferLike>,
  options: CoreProcessOptions,
  progress: ProgressCallback = () => undefined
): Promise<CoreProcessResult> {
  const started = performance.now();
  const count = width * height;
  const rgb = new Float32Array(count * 3);
  const saturation = new Float32Array(count);

  progress("analyzing", 0.1, "Preparing browser tensors");

  for (let i = 0; i < count; i += 1) {
    const offset = i * 4;
    const r = rgba[offset] / 255;
    const g = rgba[offset + 1] / 255;
    const b = rgba[offset + 2] / 255;
    rgb[i * 3] = r;
    rgb[i * 3 + 1] = g;
    rgb[i * 3 + 2] = b;
    saturation[i] = Math.max(r, g, b) - Math.min(r, g, b);
  }

  await tf.ready();
  progress("analyzing", 0.24, "Estimating edges and contrast");

  const imageTensor = tf.tensor3d(rgb, [height, width, 3]);
  const [r, g, b] = tf.split(imageTensor, 3, 2) as [tf.Tensor3D, tf.Tensor3D, tf.Tensor3D];
  const luminanceTensor = r.mul(0.299).add(g.mul(0.587)).add(b.mul(0.114)).reshape([1, height, width, 1]) as tf.Tensor4D;
  const blurTensor = tf.avgPool(luminanceTensor, [5, 5], [1, 1], "same");
  const contrastTensor = luminanceTensor.sub(blurTensor).abs() as tf.Tensor4D;
  const kernelX = tf.tensor4d([-1, 0, 1, -2, 0, 2, -1, 0, 1], [3, 3, 1, 1]);
  const kernelY = tf.tensor4d([-1, -2, -1, 0, 0, 0, 1, 2, 1], [3, 3, 1, 1]);
  const edgeX = tf.conv2d(luminanceTensor, kernelX, 1, "same");
  const edgeY = tf.conv2d(luminanceTensor, kernelY, 1, "same");
  const edgesTensor = edgeX.square().add(edgeY.square()).sqrt() as tf.Tensor4D;

  const [luminanceArray, contrastArray, edgesArray] = await Promise.all([
    luminanceTensor.reshape([height, width]).data(),
    contrastTensor.reshape([height, width]).data(),
    edgesTensor.reshape([height, width]).data()
  ]);

  tf.dispose([
    imageTensor,
    r,
    g,
    b,
    luminanceTensor,
    blurTensor,
    contrastTensor,
    kernelX,
    kernelY,
    edgeX,
    edgeY,
    edgesTensor
  ]);

  const luminance = new Float32Array(luminanceArray);
  const contrast = new Float32Array(contrastArray);
  const edges = new Float32Array(edgesArray);
  normalize(contrast);
  normalize(edges);

  progress("depth", 0.46, "Separating foreground from background");

  let borderR = 0;
  let borderG = 0;
  let borderB = 0;
  let borderCount = 0;
  const borderSize = Math.max(2, Math.round(Math.min(width, height) * 0.06));

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (x >= borderSize && y >= borderSize && x < width - borderSize && y < height - borderSize) continue;
      const offset = (y * width + x) * 4;
      borderR += rgba[offset] / 255;
      borderG += rgba[offset + 1] / 255;
      borderB += rgba[offset + 2] / 255;
      borderCount += 1;
    }
  }

  borderR /= borderCount || 1;
  borderG /= borderCount || 1;
  borderB /= borderCount || 1;

  const mask = new Float32Array(count);
  const depth = new Float32Array(count);
  let foregroundSum = 0;
  let edgeSum = 0;
  let contrastSum = 0;
  let depthSum = 0;
  let depthSqSum = 0;

  for (let y = 0; y < height; y += 1) {
    const v = height <= 1 ? 0.5 : y / (height - 1);
    for (let x = 0; x < width; x += 1) {
      const u = width <= 1 ? 0.5 : x / (width - 1);
      const index = y * width + x;
      const offset = index * 4;
      const cr = rgba[offset] / 255;
      const cg = rgba[offset + 1] / 255;
      const cb = rgba[offset + 2] / 255;
      const distance = Math.sqrt((cr - borderR) ** 2 + (cg - borderG) ** 2 + (cb - borderB) ** 2);
      const center = 1 - Math.min(1, Math.hypot(u - 0.5, v - 0.5) * 1.65);
      const colorSeparation = smoothStep(0.08, 0.42, distance);
      const objectness = Math.min(1, colorSeparation * 0.68 + center * 0.18 + saturation[index] * 0.18 + edges[index] * 0.16);
      mask[index] = objectness;
      foregroundSum += objectness;
      edgeSum += edges[index];
      contrastSum += contrast[index];

      const verticalDepth = 1 - Math.abs(v - 0.58) * 0.86;
      depth[index] =
        luminance[index] * 0.34 +
        contrast[index] * 0.22 +
        edges[index] * 0.18 +
        objectness * 0.18 +
        verticalDepth * 0.08;
    }
  }

  const maskPasses = Math.max(1, Math.round(options.smoothing));
  const smoothMask = boxBlur(mask, width, height, maskPasses);
  const smoothDepth = boxBlur(depth, width, height, Math.max(1, Math.round(options.smoothing + 1)));
  const range = normalize(smoothDepth).range;

  for (let i = 0; i < count; i += 1) {
    smoothMask[i] = Math.min(1, Math.max(0, smoothMask[i] * 1.12));
    smoothDepth[i] = smoothMask[i] > 0.08 ? Math.min(1, smoothDepth[i] * 0.72 + smoothMask[i] * 0.28) : 0;
    depthSum += smoothDepth[i];
    depthSqSum += smoothDepth[i] * smoothDepth[i];
  }

  progress("depth", 0.74, "Generating depth buffers");

  const mean = depthSum / count;
  const variance = Math.max(0, depthSqSum / count - mean * mean);
  const metrics = {
    foregroundPercent: Math.round((foregroundSum / count) * 100),
    edgeDensity: Number((edgeSum / count).toFixed(3)),
    contrastScore: Number((contrastSum / count).toFixed(3)),
    depthVariance: Number(variance.toFixed(3)),
    processingMs: Math.round(performance.now() - started)
  };

  return {
    width,
    height,
    depth: smoothDepth,
    mask: smoothMask,
    metrics,
    notes: [
      "TensorFlow.js tensor ops generated luminance, contrast, and Sobel edge maps.",
      "Foreground mask is estimated from border color separation, saliency, saturation, and edge strength.",
      range < 0.08
        ? "Low depth variation detected. Increase depth scale or try a higher-contrast image."
        : "Depth variation is suitable for a low-poly MVP mesh."
    ]
  };
}
