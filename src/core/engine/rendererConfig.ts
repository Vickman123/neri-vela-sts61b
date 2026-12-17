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
  toneMappingExposure: 0.95,
  outputColorSpace: THREE.SRGBColorSpace,
  shadows: true,
  shadowMapType: THREE.PCFSoftShadowMap,
} as const;

export const CAMERA_CONFIG = {
  fov: 48,
  near: 0.25,
  far: 2000,
  desktopInitialPosition: [-68, 44, 88] as [number, number, number],
  desktopInitialTarget: [0, 26, 2] as [number, number, number],
  xrRigInitialPosition: [-45, 0, 55] as [number, number, number],
} as const;
