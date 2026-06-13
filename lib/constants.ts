import {
  BadgeInfo,
  Box,
  Cpu,
  DatabaseZap,
  Download,
  ImagePlus,
  Layers3,
  LockKeyhole,
  ScanLine,
  Sparkles,
  Wand2,
  Zap
} from "lucide-react";

export const BRAND = {
  name: "VisionCraft AI",
  tagline: "Transform Images Into Intelligent 3D Assets",
  developer: "Developed by n1ckar"
};

export const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/gallery", label: "Gallery" },
  { href: "/docs", label: "Documentation" },
  { href: "/about", label: "About" },
  { href: "/workspace", label: "Generator" }
];

export const FEATURE_CARDS = [
  {
    icon: ImagePlus,
    title: "Image Upload",
    text: "Drop PNG, JPG, JPEG, or WEBP files and preview them instantly before processing."
  },
  {
    icon: Cpu,
    title: "Browser AI",
    text: "TensorFlow.js-powered analysis runs locally with no backend, no accounts, and no paid APIs."
  },
  {
    icon: ScanLine,
    title: "Depth Maps",
    text: "The client pipeline estimates image depth, edges, saliency, and a foreground mask."
  },
  {
    icon: Layers3,
    title: "3D Meshes",
    text: "Depth maps are converted into low-poly Three.js geometry with texture and wireframe views."
  },
  {
    icon: Download,
    title: "Exports",
    text: "Download OBJ, GLB, depth maps, and processed image assets directly from the browser."
  },
  {
    icon: DatabaseZap,
    title: "Local Projects",
    text: "Projects are saved in browser local storage only. Nothing leaves your machine."
  },
  {
    icon: Wand2,
    title: "Enhancement",
    text: "Enhance contrast, remove backgrounds, and create a basic 2x upscale of the input."
  },
  {
    icon: LockKeyhole,
    title: "Free Hosting",
    text: "Static export works on GitHub Pages, Netlify, Vercel, or any static hosting provider."
  }
];

export const PIPELINE_STEPS = [
  "Decode image",
  "Analyze color and edges",
  "Estimate foreground mask",
  "Generate depth map",
  "Build low-poly mesh",
  "Prepare exports"
];

export const DOC_SECTIONS = [
  {
    title: "Client-only Architecture",
    body:
      "VisionCraft AI is a pure frontend application. Image analysis, depth estimation, mesh generation, project saving, and exports all run inside the browser."
  },
  {
    title: "AI Processing",
    body:
      "The MVP uses TensorFlow.js tensor operations plus browser workers to estimate depth from luminance, contrast, edges, saliency, and foreground segmentation. ONNX Runtime Web is included as an extension point for drop-in open-source browser models."
  },
  {
    title: "Local Storage",
    body:
      "Saved projects use browser local storage. There is no database, server account, authentication layer, or cloud upload path."
  },
  {
    title: "Static Deployment",
    body:
      "Run npm run build and deploy the generated out folder to a static host. No server process is required after build time."
  }
];

export const SECURITY_POINTS = [
  { icon: LockKeyhole, label: "No login" },
  { icon: BadgeInfo, label: "No paid API" },
  { icon: DatabaseZap, label: "No database" },
  { icon: Box, label: "Static host ready" },
  { icon: Zap, label: "Browser worker pipeline" },
  { icon: Sparkles, label: "Open-source stack" }
];
