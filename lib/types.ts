export type ProcessingStage =
  | "idle"
  | "loading"
  | "analyzing"
  | "depth"
  | "mesh"
  | "ready"
  | "error";

export type UploadedImage = {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  width: number;
  height: number;
  createdAt: string;
};

export type ProcessingOptions = {
  resolution: number;
  depthScale: number;
  smoothing: number;
  invertDepth: boolean;
  lowPoly: boolean;
  reconstructionMode?: "smart" | "box" | "solid" | "relief";
  removeBackground: boolean;
  enhanceImage: boolean;
  upscaleImage: boolean;
};

export type ProcessingProgress = {
  stage: ProcessingStage;
  progress: number;
  label: string;
};

export type AIAnalysisResult = {
  depthWidth: number;
  depthHeight: number;
  depthValues: number[];
  maskValues: number[];
  depthMapUrl: string;
  maskUrl: string;
  cutoutUrl: string;
  enhancedUrl: string;
  upscaledUrl?: string;
  textureUrl: string;
  metrics: {
    foregroundPercent: number;
    edgeDensity: number;
    contrastScore: number;
    depthVariance: number;
    processingMs: number;
  };
  notes: string[];
};

export type MeshData = {
  vertices: number[];
  uvs: number[];
  indices: number[];
  widthSegments: number;
  heightSegments: number;
  stats: {
    vertices: number;
    faces: number;
    width: number;
    height: number;
    depthRange: number;
    mode?: string;
    confidence?: number;
  };
};

export type SavedProject = {
  id: string;
  name: string;
  image: UploadedImage;
  result: AIAnalysisResult;
  mesh: MeshData;
  settings: ProcessingOptions;
  createdAt: string;
  updatedAt: string;
};

export type WorkerRequest = {
  type: "process";
  width: number;
  height: number;
  buffer: ArrayBuffer;
  options: Pick<ProcessingOptions, "smoothing">;
};

export type WorkerProgressMessage = {
  type: "progress";
  stage: ProcessingStage;
  progress: number;
  label: string;
};

export type WorkerResultMessage = {
  type: "result";
  width: number;
  height: number;
  depth: ArrayBuffer;
  mask: ArrayBuffer;
  metrics: AIAnalysisResult["metrics"];
  notes: string[];
};

export type WorkerErrorMessage = {
  type: "error";
  message: string;
};

export type WorkerMessage = WorkerProgressMessage | WorkerResultMessage | WorkerErrorMessage;
