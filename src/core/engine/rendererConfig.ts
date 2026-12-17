import * as THREE from 'three';

/**
 * Configuración base del renderer WebGL optimizada para escritorio y Meta Quest 3S.
 * Mantiene dpr acotado para sostener fluidez (objetivo 72-90 FPS en hardware autónomo).
 */
export const RENDERER_CONFIG = {
  dpr: [1, 1.5] as [number, number],
  antialias: true,
  powerPreference: 'high-performance' as WebGLPowerPreference,
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1.0,
  outputColorSpace: THREE.SRGBColorSpace,
  shadows: true,
  shadowMapType: THREE.PCFSoftShadowMap,
} as const;

export const CAMERA_CONFIG = {
  fov: 50,
  near: 0.25,
  far: 2000,
  desktopInitialPosition: [-85, 48, -95] as [number, number, number],
  desktopInitialTarget: [0, 26, 0] as [number, number, number],
  xrRigInitialPosition: [-45, 0, -55] as [number, number, number],
} as const;
