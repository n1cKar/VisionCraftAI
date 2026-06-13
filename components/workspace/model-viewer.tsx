"use client";

import { Canvas, useLoader } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { Grid2X2, Image as ImageIcon, Layers3 } from "lucide-react";
import { Suspense, useEffect, useMemo } from "react";
import {
  BufferGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  SRGBColorSpace,
  TextureLoader,
  Uint32BufferAttribute
} from "three";
import { CanvasPixelProbe } from "@/components/canvas-pixel-probe";
import type { MeshData, ProcessingOptions } from "@/lib/types";
import { cx } from "@/lib/utils";

const FALLBACK_TEXTURE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR42mN8+vTpfwYGBgYGJgYAbgUEAkwvpkYAAAAASUVORK5CYII=";

function GeneratedMesh({
  mesh,
  textureUrl,
  showTexture,
  wireframe,
  lowPoly
}: {
  mesh: MeshData;
  textureUrl?: string;
  showTexture: boolean;
  wireframe: boolean;
  lowPoly: boolean;
}) {
  const texture = useLoader(TextureLoader, textureUrl || FALLBACK_TEXTURE);
  const geometry = useMemo(() => {
    const nextGeometry = new BufferGeometry();
    nextGeometry.setAttribute("position", new Float32BufferAttribute(mesh.vertices, 3));
    nextGeometry.setAttribute("uv", new Float32BufferAttribute(mesh.uvs, 2));
    nextGeometry.setIndex(new Uint32BufferAttribute(mesh.indices, 1));
    nextGeometry.computeVertexNormals();
    nextGeometry.computeBoundingSphere();
    return nextGeometry;
  }, [mesh]);

  useEffect(() => {
    texture.colorSpace = SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} rotation={[-0.08, 0, 0]}>
      <meshStandardMaterial
        map={showTexture ? texture : undefined}
        color={showTexture ? new Color("#ffffff") : new Color("#38d5ff")}
        roughness={0.54}
        metalness={0.08}
        side={DoubleSide}
        transparent={showTexture}
        alphaTest={showTexture ? 0.18 : 0}
        depthWrite={!showTexture || wireframe}
        wireframe={wireframe}
        flatShading={lowPoly}
      />
    </mesh>
  );
}

function EmptyScene() {
  return (
    <mesh rotation={[0.8, 0.2, -0.3]}>
      <boxGeometry args={[1.4, 1.4, 1.4, 3, 3, 3]} />
      <meshStandardMaterial color="#38d5ff" wireframe opacity={0.8} transparent />
    </mesh>
  );
}

export function ModelViewer({
  mesh,
  textureUrl,
  options,
  wireframe,
  texture,
  onWireframeChange,
  onTextureChange
}: {
  mesh: MeshData | null;
  textureUrl?: string;
  options: ProcessingOptions;
  wireframe: boolean;
  texture: boolean;
  onWireframeChange: (value: boolean) => void;
  onTextureChange: (value: boolean) => void;
}) {
  return (
    <section className="glass rounded-lg p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-cyan">3D Model Preview</p>
          <h2 className="mt-1 text-xl font-semibold text-white">Real-time viewer</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            title="Toggle wireframe"
            aria-label="Toggle wireframe"
            onClick={() => onWireframeChange(!wireframe)}
            className={cx(
              "focus-ring grid h-10 w-10 place-items-center rounded-lg border border-white/12 bg-white/8 text-white/70 hover:text-white",
              wireframe && "border-cyan/55 bg-cyan/15 text-cyan"
            )}
          >
            <Grid2X2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Toggle texture"
            aria-label="Toggle texture"
            onClick={() => onTextureChange(!texture)}
            className={cx(
              "focus-ring grid h-10 w-10 place-items-center rounded-lg border border-white/12 bg-white/8 text-white/70 hover:text-white",
              texture && "border-mint/55 bg-mint/15 text-mint"
            )}
          >
            <ImageIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative mt-4 h-[300px] overflow-hidden rounded-lg border border-white/10 bg-[#05070c] min-[420px]:h-[340px] sm:mt-5 sm:h-[420px]">
        <Canvas
          camera={{ position: [0, 0.2, 5.2], fov: 45 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}
          onCreated={({ scene }) => {
            scene.background = new Color("#05070c");
          }}
        >
          <ambientLight intensity={0.8} />
          <directionalLight position={[3, 4, 5]} intensity={2.4} />
          <pointLight position={[-4, 1, 2]} intensity={7} color="#38d5ff" />
          <pointLight position={[3, -2, -1]} intensity={4} color="#ffb454" />
          <Suspense fallback={null}>
            {mesh ? (
              <GeneratedMesh
                mesh={mesh}
                textureUrl={textureUrl}
                showTexture={texture}
                wireframe={wireframe}
                lowPoly={options.lowPoly}
              />
            ) : (
              <EmptyScene />
            )}
            <Environment preset="city" />
          </Suspense>
          <gridHelper args={[5.2, 18, "#315a68", "#1d2a36"]} position={[0, -1.8, 0]} />
          <OrbitControls enableDamping makeDefault enablePan enableZoom minDistance={2.2} maxDistance={9} />
          <CanvasPixelProbe id="workspace-model" />
        </Canvas>
        {!mesh ? (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-lg border border-white/10 bg-black/45 px-3 py-3 text-xs text-white/62 backdrop-blur-md sm:inset-x-4 sm:bottom-4 sm:text-sm">
            <Layers3 className="h-4 w-4 text-cyan" />
            Generated geometry appears here after processing.
          </div>
        ) : null}
      </div>
    </section>
  );
}
