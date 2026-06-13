import type { UploadedImage } from "./types";
import { createId } from "./utils";

export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

export function validateImageFile(file: File) {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    return "Use a PNG, JPG, JPEG, or WEBP image.";
  }

  if (file.size > 12 * 1024 * 1024) {
    return "Use an image smaller than 12 MB for the browser MVP.";
  }

  return null;
}

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export function loadImage(dataUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not decode the image."));
    image.src = dataUrl;
  });
}

export async function createUploadedImage(file: File): Promise<UploadedImage> {
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);
  return {
    id: createId("image"),
    name: file.name.replace(/\.[^/.]+$/, "") || "Untitled image",
    type: file.type,
    size: file.size,
    dataUrl,
    width: image.naturalWidth,
    height: image.naturalHeight,
    createdAt: new Date().toISOString()
  };
}

export async function createUploadedImageFromDataUrl(dataUrl: string, name: string): Promise<UploadedImage> {
  const image = await loadImage(dataUrl);
  const blob = await (await fetch(dataUrl)).blob();
  return {
    id: createId("demo"),
    name,
    type: blob.type || "image/svg+xml",
    size: blob.size,
    dataUrl,
    width: image.naturalWidth || 960,
    height: image.naturalHeight || 640,
    createdAt: new Date().toISOString()
  };
}

export async function imageToSampleData(dataUrl: string, maxSide = 144) {
  const image = await loadImage(dataUrl);
  const ratio = image.naturalWidth / image.naturalHeight;
  const width = ratio >= 1 ? maxSide : Math.max(24, Math.round(maxSide * ratio));
  const height = ratio >= 1 ? Math.max(24, Math.round(maxSide / ratio)) : maxSide;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);
  return {
    imageData: context.getImageData(0, 0, width, height),
    width,
    height
  };
}

export function depthToDataUrl(depth: Float32Array, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  const output = context.createImageData(width, height);
  for (let i = 0; i < depth.length; i += 1) {
    const value = Math.max(0, Math.min(255, Math.round(depth[i] * 255)));
    const offset = i * 4;
    output.data[offset] = value;
    output.data[offset + 1] = value;
    output.data[offset + 2] = value;
    output.data[offset + 3] = 255;
  }
  context.putImageData(output, 0, 0);
  return canvas.toDataURL("image/png");
}

export function maskToDataUrl(mask: Float32Array, width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  const output = context.createImageData(width, height);
  for (let i = 0; i < mask.length; i += 1) {
    const value = Math.max(0, Math.min(255, Math.round(mask[i] * 255)));
    const offset = i * 4;
    output.data[offset] = value;
    output.data[offset + 1] = value;
    output.data[offset + 2] = value;
    output.data[offset + 3] = 255;
  }
  context.putImageData(output, 0, 0);
  return canvas.toDataURL("image/png");
}

export async function createProcessedImageUrls(
  imageDataUrl: string,
  mask: Float32Array,
  maskWidth: number,
  maskHeight: number,
  options: { removeBackground: boolean; enhanceImage: boolean; upscaleImage: boolean }
) {
  const image = await loadImage(imageDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  if (options.enhanceImage) {
    context.filter = "contrast(1.14) saturate(1.18) brightness(1.04)";
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  context.filter = "none";

  const enhancedUrl = canvas.toDataURL("image/png");
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 1) {
    const sampleY = Math.min(maskHeight - 1, Math.max(0, Math.floor((y / canvas.height) * maskHeight)));
    for (let x = 0; x < canvas.width; x += 1) {
      const sampleX = Math.min(maskWidth - 1, Math.max(0, Math.floor((x / canvas.width) * maskWidth)));
      const alpha = options.removeBackground ? mask[sampleY * maskWidth + sampleX] : 1;
      const offset = (y * canvas.width + x) * 4;
      pixels.data[offset + 3] = Math.max(0, Math.min(255, Math.round(alpha * 255)));
    }
  }

  context.putImageData(pixels, 0, 0);
  const cutoutUrl = canvas.toDataURL("image/png");

  let upscaledUrl: string | undefined;
  if (options.upscaleImage) {
    const upscaleCanvas = document.createElement("canvas");
    upscaleCanvas.width = canvas.width * 2;
    upscaleCanvas.height = canvas.height * 2;
    const upscaleContext = upscaleCanvas.getContext("2d");
    if (upscaleContext) {
      upscaleContext.imageSmoothingEnabled = true;
      upscaleContext.imageSmoothingQuality = "high";
      upscaleContext.drawImage(canvas, 0, 0, upscaleCanvas.width, upscaleCanvas.height);
      upscaledUrl = upscaleCanvas.toDataURL("image/png");
    }
  }

  return {
    enhancedUrl,
    cutoutUrl,
    upscaledUrl,
    textureUrl: options.removeBackground ? cutoutUrl : enhancedUrl
  };
}
