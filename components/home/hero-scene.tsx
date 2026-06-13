"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial } from "@react-three/drei";
import { useRef } from "react";
import type { Mesh } from "three";
import { CanvasPixelProbe } from "@/components/canvas-pixel-probe";

function GemMesh() {
  const meshRef = useRef<Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.28;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.45) * 0.16;
  });

  return (
    <Float speed={1.8} rotationIntensity={0.35} floatIntensity={0.55}>
      <mesh ref={meshRef} position={[0, 0.1, 0]}>
        <icosahedronGeometry args={[1.55, 2]} />
        <MeshTransmissionMaterial
          color="#38d5ff"
          thickness={0.7}
          roughness={0.18}
          transmission={0.82}
          chromaticAberration={0.08}
          anisotropicBlur={0.18}
          backside
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.65, 0]}>
        <torusGeometry args={[1.65, 0.012, 8, 96]} />
        <meshBasicMaterial color="#ffb454" transparent opacity={0.62} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -1.82, 0]}>
        <torusGeometry args={[2.08, 0.008, 8, 96]} />
        <meshBasicMaterial color="#41f0ad" transparent opacity={0.45} />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0.35, 5], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
      <ambientLight intensity={1.2} />
      <directionalLight position={[4, 4, 4]} intensity={1.8} color="#ffffff" />
      <pointLight position={[-3, 2, 2]} intensity={6} color="#38d5ff" />
      <pointLight position={[3, -1, -1]} intensity={4} color="#ffb454" />
      <GemMesh />
      <CanvasPixelProbe id="home-hero" />
    </Canvas>
  );
}
