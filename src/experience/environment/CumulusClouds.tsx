/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EnvironmentConfig } from './environmentConfig';

export interface CumulusCloudsProps {
  config: EnvironmentConfig;
}

interface CloudSeed {
  angle: number;
  radius: number;
  heightOffset: number;
  scaleX: number;
  scaleY: number;
  tint: number;
}

/**
 * Genera una textura procedural suave tipo Cumulus en memoria (1 sola textura compartida).
 */
function createCloudTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const lobes = [
      { x: 128, y: 138, r: 66, a: 0.55 },
      { x: 92, y: 146, r: 48, a: 0.45 },
      { x: 164, y: 146, r: 50, a: 0.45 },
      { x: 112, y: 108, r: 52, a: 0.5 },
      { x: 146, y: 112, r: 46, a: 0.45 },
      { x: 64, y: 156, r: 34, a: 0.3 },
      { x: 192, y: 156, r: 34, a: 0.3 },
    ];

    for (const lobe of lobes) {
      const grad = ctx.createRadialGradient(lobe.x, lobe.y, lobe.r * 0.1, lobe.x, lobe.y, lobe.r);
      grad.addColorStop(0, `rgba(255, 255, 255, ${lobe.a})`);
      grad.addColorStop(0.55, `rgba(248, 252, 255, ${lobe.a * 0.45})`);
      grad.addColorStop(1, 'rgba(240, 248, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Nubes Cumulus ligeras y dispersas mediante InstancedMesh (1 único draw call).
 * Ubicadas en periferia lejana para nunca obstruir Atlantis ni la torre FSS/RSS.
 */
export function CumulusClouds({ config }: CumulusCloudsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const texture = useMemo(() => createCloudTexture(), []);

  const maxCount = useMemo(() => {
    if (config.quality === 'low' || config.cloudDensity <= 0) return 0;
    const base = config.quality === 'medium' ? 14 : 24;
    return Math.max(0, Math.round(base * Math.min(1, config.cloudDensity)));
  }, [config.quality, config.cloudDensity]);

  const seeds = useMemo<CloudSeed[]>(() => {
    const list: CloudSeed[] = [];
    for (let i = 0; i < 24; i++) {
      // Distribución determinista alrededor del horizonte y cielo medio-alto
      const angle = (i / 24) * Math.PI * 2 + ((i % 3) - 1) * 0.11;
      const band = i % 3;
      const radius = config.cloudSpread + (band === 0 ? -40 : band === 1 ? 60 : 150);
      const heightOffset = band === 0 ? -38 : band === 1 ? 15 : 68;
      const scaleX = 95 + (i % 5) * 26;
      const scaleY = 44 + (i % 4) * 11;
      const tint = 0.94 + (i % 3) * 0.03;
      list.push({ angle, radius, heightOffset, scaleX, scaleY, tint });
    }
    return list;
  }, [config.cloudSpread]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || maxCount === 0) return;

    const color = new THREE.Color();
    for (let i = 0; i < maxCount; i++) {
      const s = seeds[i];
      const x = Math.cos(s.angle) * s.radius;
      const z = Math.sin(s.angle) * s.radius;
      const y = config.cloudHeight + s.heightOffset;
      dummy.position.set(x, y, z);
      dummy.lookAt(0, y * 0.65, 0);
      dummy.scale.set(s.scaleX, s.scaleY, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      color.setRGB(s.tint, s.tint, Math.min(1, s.tint + 0.01));
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [maxCount, seeds, config.cloudHeight, dummy]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || maxCount === 0 || config.cloudSpeed <= 0) return;
    mesh.rotation.y += delta * config.cloudSpeed * 0.02;
  });

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  if (maxCount === 0) {
    return null;
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, maxCount]}
      name="KSC_Cumulus_Clouds"
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.78}
        depthWrite={false}
        fog
      />
    </instancedMesh>
  );
}
