# VisionCraft AI

**VisionCraft AI** transforms uploaded 2D images into simple 3D assets directly in the browser.

Tagline: **Transform Images Into Intelligent 3D Assets**  
Developer credit: **Developed by n1ckar**

## What This MVP Does

- Upload PNG, JPG, JPEG, and WEBP images.
- Drag and drop images into the generator workspace.
- Analyze images locally with TensorFlow.js tensor operations in a browser worker.
- Estimate a depth map from luminance, contrast, edges, saliency, and foreground separation.
- Remove backgrounds with a local foreground mask.
- Generate a low-poly Three.js mesh from the depth map.
- Preview the mesh with rotate, zoom, pan, texture, and wireframe controls.
- Export OBJ, GLB, depth map PNG, and texture PNG files.
- Save, load, and delete projects with browser local storage only.
- Run as a static frontend app with no backend, database, cloud storage, paid APIs, accounts, login, or Stripe.

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Three.js
- React Three Fiber
- Framer Motion
- TensorFlow.js
- ONNX Runtime Web as an extension point for future open-source browser models
- Browser Local Storage

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local URL shown in the terminal.

## Build Static Output

```bash
npm run build
```

The static site is generated in the `out` folder because `next.config.mjs` uses `output: "export"`.

## Deploy

Upload the `out` folder to any static host:

- GitHub Pages
- Netlify
- Vercel
- Cloudflare Pages
- Any static file hosting provider

No server process is required after the build.

## Privacy And Cost Model

VisionCraft AI is frontend-only. Uploaded files are decoded in the browser and never sent to a server by this app. Saved projects use local storage in the same browser. The MVP uses free and open-source packages only.

## Notes On AI Models

This MVP ships with a practical local AI-assisted pipeline built with TensorFlow.js tensor operations. It is intentionally lightweight so it can run on static hosting. The architecture also includes ONNX Runtime Web in the dependency stack so open-source depth or segmentation models can be added later without changing the frontend-only deployment model.
