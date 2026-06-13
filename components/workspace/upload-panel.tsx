"use client";

import { ImagePlus, UploadCloud, X } from "lucide-react";
import { DragEvent, useRef, useState } from "react";
import { DEMO_IMAGES } from "@/lib/demo";
import type { UploadedImage } from "@/lib/types";
import { createUploadedImage, createUploadedImageFromDataUrl, validateImageFile } from "@/lib/image-utils";
import { cx, formatBytes } from "@/lib/utils";

export function UploadPanel({
  image,
  disabled,
  onImage,
  onError
}: {
  image: UploadedImage | null;
  disabled: boolean;
  onImage: (image: UploadedImage | null) => void;
  onError: (message: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const validation = validateImageFile(file);
    if (validation) {
      onError(validation);
      return;
    }

    try {
      onError(null);
      onImage(await createUploadedImage(file));
    } catch (error) {
      onError(error instanceof Error ? error.message : "Could not load the image.");
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files[0]);
  };

  const loadDemo = async (demoId: string) => {
    const demo = DEMO_IMAGES.find((item) => item.id === demoId);
    if (!demo) return;
    onError(null);
    onImage(await createUploadedImageFromDataUrl(demo.dataUrl, demo.title));
  };

  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-cyan">Upload Panel</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Input image</h2>
        </div>
        {image ? (
          <button
            type="button"
            title="Clear image"
            aria-label="Clear image"
            disabled={disabled}
            onClick={() => onImage(null)}
            className="focus-ring grid h-9 w-9 place-items-center rounded-lg border border-white/12 bg-white/8 text-white/70 hover:text-white disabled:opacity-45"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cx(
          "mt-4 flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center transition sm:mt-5 sm:min-h-[230px] sm:p-5",
          dragging ? "border-cyan bg-cyan/10" : "border-white/18 bg-white/[0.04] hover:border-cyan/55 hover:bg-cyan/8"
        )}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="hidden"
          disabled={disabled}
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />
        {image ? (
          <div className="w-full">
            <img src={image.dataUrl} alt={image.name} className="mx-auto max-h-52 rounded-lg object-contain sm:max-h-64" />
            <div className="mt-4 grid gap-1 text-sm text-white/62">
              <span className="font-semibold text-white">{image.name}</span>
              <span>
                {image.width} x {image.height} px, {formatBytes(image.size)}
              </span>
            </div>
          </div>
        ) : (
          <>
            <span className="grid h-14 w-14 place-items-center rounded-lg border border-cyan/30 bg-cyan/10">
              <UploadCloud className="h-7 w-7 text-cyan" />
            </span>
            <p className="mt-4 font-semibold text-white">Drop an image or click to browse</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-white/58">PNG, JPG, JPEG, and WEBP are processed locally.</p>
          </>
        )}
      </div>

      <div className="mt-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-white">
          <ImagePlus className="h-4 w-4 text-mint" />
          Example images
        </div>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_IMAGES.map((demo) => (
            <button
              key={demo.id}
              type="button"
              disabled={disabled}
              onClick={() => void loadDemo(demo.id)}
              className="focus-ring overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] text-left transition hover:border-mint/45 disabled:opacity-45"
            >
              <img src={demo.dataUrl} alt={demo.title} className="aspect-[4/3] w-full object-cover" />
              <span className="block truncate px-2 py-2 text-xs text-white/70">{demo.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
