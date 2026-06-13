import type { MeshData } from "./types";
import { downloadBlob, safeProjectName } from "./utils";

export function meshToObj(mesh: MeshData, name: string) {
  const lines = [`# VisionCraft AI OBJ export`, `o ${safeProjectName(name)}`];

  for (let i = 0; i < mesh.vertices.length; i += 3) {
    lines.push(`v ${mesh.vertices[i].toFixed(6)} ${mesh.vertices[i + 1].toFixed(6)} ${mesh.vertices[i + 2].toFixed(6)}`);
  }

  for (let i = 0; i < mesh.uvs.length; i += 2) {
    lines.push(`vt ${mesh.uvs[i].toFixed(6)} ${mesh.uvs[i + 1].toFixed(6)}`);
  }

  lines.push("s 1");
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const a = mesh.indices[i] + 1;
    const b = mesh.indices[i + 1] + 1;
    const c = mesh.indices[i + 2] + 1;
    lines.push(`f ${a}/${a} ${b}/${b} ${c}/${c}`);
  }

  return lines.join("\n");
}

export function downloadObj(mesh: MeshData, name: string) {
  const blob = new Blob([meshToObj(mesh, name)], { type: "text/plain;charset=utf-8" });
  downloadBlob(blob, `${safeProjectName(name)}.obj`);
}

async function loadTexture(THREE: typeof import("three"), textureUrl?: string) {
  if (!textureUrl) return undefined;

  return new Promise<import("three").Texture | undefined>((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load(
      textureUrl,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.flipY = false;
        texture.needsUpdate = true;
        resolve(texture);
      },
      undefined,
      () => resolve(undefined)
    );
  });
}

export async function downloadGlb(mesh: MeshData, name: string, textureUrl?: string) {
  const THREE = await import("three");
  const { GLTFExporter } = await import("three/examples/jsm/exporters/GLTFExporter.js");

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(mesh.vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(mesh.uvs, 2));
  geometry.setIndex(mesh.indices);
  geometry.computeVertexNormals();

  const texture = await loadTexture(THREE, textureUrl);
  const material = new THREE.MeshStandardMaterial({
    color: texture ? "#ffffff" : "#38d5ff",
    map: texture,
    roughness: 0.48,
    metalness: 0.06,
    side: THREE.DoubleSide,
    transparent: Boolean(texture),
    alphaTest: texture ? 0.18 : 0,
    flatShading: true
  });

  const model = new THREE.Mesh(geometry, material);
  model.name = safeProjectName(name);
  const scene = new THREE.Scene();
  scene.add(model);

  const exporter = new GLTFExporter();
  const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    exporter.parse(
      scene,
      (output) => {
        if (output instanceof ArrayBuffer) {
          resolve(output);
          return;
        }
        reject(new Error("GLB exporter returned JSON instead of binary output."));
      },
      (error) => reject(error),
      { binary: true }
    );
  });

  downloadBlob(new Blob([arrayBuffer], { type: "model/gltf-binary" }), `${safeProjectName(name)}.glb`);
}
