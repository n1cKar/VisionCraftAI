"use client";

import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Keyboard } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DepthPreview } from "./depth-preview";
import { EnhancementPanel } from "./enhancement-panel";
import { ExportPanel } from "./export-panel";
import { ModelViewer } from "./model-viewer";
import { ModelStats } from "./model-stats";
import { defaultOptions, ProcessingPanel } from "./processing-panel";
import { ProjectManager } from "./project-manager";
import { UploadPanel } from "./upload-panel";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useLocalProjects } from "@/hooks/use-local-projects";
import { DEMO_IMAGES } from "@/lib/demo";
import { runVisionPipeline } from "@/lib/ai/pipeline";
import { createUploadedImageFromDataUrl } from "@/lib/image-utils";
import { createMeshFromDepth } from "@/lib/mesh";
import type { AIAnalysisResult, MeshData, ProcessingOptions, ProcessingProgress, SavedProject, UploadedImage } from "@/lib/types";
import { createId } from "@/lib/utils";
import { downloadObj } from "@/lib/exporters";

const initialProgress: ProcessingProgress = {
  stage: "idle",
  progress: 0,
  label: "Waiting for image"
};

export function WorkspaceApp() {
  const searchParams = useSearchParams();
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [mesh, setMesh] = useState<MeshData | null>(null);
  const [options, setOptions] = useState<ProcessingOptions>(defaultOptions);
  const [progress, setProgress] = useState<ProcessingProgress>(initialProgress);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wireframe, setWireframe] = useState(false);
  const [texture, setTexture] = useState(true);
  const [projectName, setProjectName] = useState("VisionCraft model");
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const { projects, save, remove } = useLocalProjects();

  useEffect(() => {
    const demoId = searchParams.get("demo");
    if (!demoId || image) return;
    const demo = DEMO_IMAGES.find((item) => item.id === demoId);
    if (!demo) return;

    createUploadedImageFromDataUrl(demo.dataUrl, demo.title)
      .then((loaded) => {
        setImage(loaded);
        setProjectName(loaded.name);
      })
      .catch(() => setError("Could not load the selected demo image."));
  }, [image, searchParams]);

  useEffect(() => {
    if (!image || !result) return;
    setMesh(createMeshFromDepth(image, result, options));
  }, [
    image,
    result,
    options.resolution,
    options.depthScale,
    options.invertDepth,
    options.lowPoly,
    options.reconstructionMode
  ]);

  const handleImage = (nextImage: UploadedImage | null) => {
    setImage(nextImage);
    setResult(null);
    setMesh(null);
    setActiveProjectId(null);
    setProgress(nextImage ? { stage: "idle", progress: 0, label: "Ready to process" } : initialProgress);
    if (nextImage) {
      setProjectName(nextImage.name);
    }
  };

  const processImage = useCallback(async () => {
    if (!image || busy) return;
    setBusy(true);
    setError(null);
    setProgress({ stage: "loading", progress: 0.02, label: "Starting local AI pipeline" });

    try {
      const nextResult = await runVisionPipeline(image, options, setProgress);
      const nextMesh = createMeshFromDepth(image, nextResult, options);
      setResult(nextResult);
      setMesh(nextMesh);
      setProgress({ stage: "ready", progress: 1, label: "Model ready" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Processing failed.");
      setProgress({ stage: "error", progress: 0, label: "Processing failed" });
    } finally {
      setBusy(false);
    }
  }, [busy, image, options]);

  const saveProject = useCallback(() => {
    if (!image || !result || !mesh) {
      setError("Process an image before saving a project.");
      return;
    }

    const now = new Date().toISOString();
    const project: SavedProject = {
      id: activeProjectId ?? createId("project"),
      name: projectName.trim() || image.name,
      image,
      result,
      mesh,
      settings: options,
      createdAt: now,
      updatedAt: now
    };
    save(project);
    setActiveProjectId(project.id);
    setError(null);
  }, [activeProjectId, image, mesh, options, projectName, result, save]);

  const loadProject = (project: SavedProject) => {
    setImage(project.image);
    setResult(project.result);
    setMesh(project.mesh);
    setOptions(project.settings);
    setProjectName(project.name);
    setActiveProjectId(project.id);
    setProgress({ stage: "ready", progress: 1, label: "Loaded saved project" });
    setError(null);
  };

  const removeProject = (id: string) => {
    remove(id);
    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
  };

  const shortcuts = useMemo(
    () => ({
      onProcess: processImage,
      onSave: saveProject,
      onWireframe: () => setWireframe((value) => !value),
      onTexture: () => setTexture((value) => !value),
      onExportObj: () => {
        if (mesh) downloadObj(mesh, projectName);
      }
    }),
    [mesh, processImage, projectName, saveProject]
  );
  useKeyboardShortcuts(shortcuts);

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-5 flex flex-col gap-4 sm:mb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan">Generator Workspace</p>
          <h1 className="mt-2 text-3xl font-semibold text-white sm:mt-3 sm:text-4xl">VisionCraft AI Studio</h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-white/62">
            Upload an image, run local browser analysis, preview the generated low-poly model, and export free 3D assets.
          </p>
        </div>
        <div className="glass hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/62 sm:flex">
          <Keyboard className="h-4 w-4 text-mint" />
          Ctrl+Enter, Ctrl+S, W, T, Ctrl+E
        </div>
      </div>

      {error ? (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-rose/35 bg-rose/12 p-4 text-sm text-white">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
          {error}
        </div>
      ) : result ? (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-mint/30 bg-mint/10 p-4 text-sm text-white/75">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
          Local mesh generated. Nothing was uploaded or stored outside this browser.
        </div>
      ) : null}

      <div className="grid gap-4 sm:gap-5 xl:grid-cols-[minmax(360px,420px)_minmax(0,1fr)]">
        <div className="grid content-start gap-5">
          <UploadPanel image={image} disabled={busy} onImage={handleImage} onError={setError} />
          <ProcessingPanel
            options={options}
            progress={progress}
            busy={busy}
            disabled={!image}
            onOptionsChange={setOptions}
            onProcess={processImage}
          />
          <EnhancementPanel options={options} result={result} onOptionsChange={setOptions} />
          <ProjectManager
            projects={projects}
            projectName={projectName}
            canSave={Boolean(image && result && mesh)}
            onProjectNameChange={setProjectName}
            onSave={saveProject}
            onLoad={loadProject}
            onDelete={removeProject}
          />
        </div>

        <div className="grid content-start gap-5">
          <DepthPreview image={image} result={result} />
          <ModelViewer
            mesh={mesh}
            textureUrl={result?.textureUrl}
            options={options}
            wireframe={wireframe}
            texture={texture}
            onWireframeChange={setWireframe}
            onTextureChange={setTexture}
          />
          <ModelStats result={result} mesh={mesh} />
          {result ? (
            <div className="glass rounded-lg p-5">
              <p className="text-sm font-semibold text-cyan">AI Notes</p>
              <div className="mt-3 grid gap-2">
                {result.notes.map((note) => (
                  <p key={note} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-3 text-sm text-white/62">
                    {note}
                  </p>
                ))}
              </div>
            </div>
          ) : null}
          <ExportPanel mesh={mesh} result={result} imageName={projectName} />
        </div>
      </div>
    </div>
  );
}
