"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

type CanvasProbeStats = {
  width: number;
  height: number;
  samples: number;
  uniqueBuckets: number;
  mean: number;
  variance: number;
  nonBlank: boolean;
  updatedAt: number;
};

declare global {
  interface Window {
    __visioncraftCanvasStats?: Record<string, CanvasProbeStats>;
  }
}

export function CanvasPixelProbe({ id }: { id: string }) {
  const { gl } = useThree();
  const frameCount = useRef(0);
  const pending = useRef(false);

  useEffect(() => {
    gl.domElement.dataset.visioncraftProbeId = id;
    gl.domElement.dataset.visioncraftProbeMounted = "true";
  }, [gl, id]);

  useFrame(() => {
    frameCount.current += 1;
    if (pending.current) return;
    if (frameCount.current !== 4 && frameCount.current % 24 !== 0) return;
    pending.current = true;

    window.requestAnimationFrame(() => {
      pending.current = false;
      try {
        const context = gl.getContext();
        const width = gl.domElement.width;
        const height = gl.domElement.height;
        const stepX = Math.max(1, Math.floor(width / 32));
        const stepY = Math.max(1, Math.floor(height / 32));
        const pixel = new Uint8Array(4);
        const buckets = new Set<string>();
        let samples = 0;
        let sum = 0;
        let sumSq = 0;

        for (let y = 0; y < height; y += stepY) {
          for (let x = 0; x < width; x += stepX) {
            context.readPixels(x, y, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel);
            const luminance = (pixel[0] + pixel[1] + pixel[2]) / 3;
            sum += luminance;
            sumSq += luminance * luminance;
            samples += 1;
            buckets.add(`${pixel[0] >> 4},${pixel[1] >> 4},${pixel[2] >> 4}`);
          }
        }

        const mean = sum / Math.max(1, samples);
        const variance = sumSq / Math.max(1, samples) - mean * mean;
        const stats: CanvasProbeStats = {
          width,
          height,
          samples,
          uniqueBuckets: buckets.size,
          mean: Number(mean.toFixed(2)),
          variance: Number(variance.toFixed(2)),
          nonBlank: (buckets.size > 2 && variance > 4) || (mean > 2 && variance > 20),
          updatedAt: Date.now()
        };

        window.__visioncraftCanvasStats = {
          ...(window.__visioncraftCanvasStats ?? {}),
          [id]: stats
        };
        gl.domElement.dataset.visioncraftProbeId = id;
        gl.domElement.dataset.visioncraftProbe = JSON.stringify(stats);
        delete gl.domElement.dataset.visioncraftProbeError;
      } catch (error) {
        gl.domElement.dataset.visioncraftProbeError = error instanceof Error ? error.message : "Canvas readback failed";
      }
    });
  });

  return null;
}
