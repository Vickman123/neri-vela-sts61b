/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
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
  toneMappingExposure: 0.88,
  outputColorSpace: THREE.SRGBColorSpace,
  shadows: true,
  shadowMapType: THREE.PCFSoftShadowMap,
} as const;

export const CAMERA_CONFIG = {
  fov: 56,
  near: 0.2,
  far: 2000,
  // Cámara en primera persona a altura humana sobre el apron de concreto (0.8 + 1.72 = 2.52 m)
  desktopInitialPosition: [-28, 2.52, 48] as [number, number, number],
  desktopInitialTarget: [0, 22, 0] as [number, number, number],
  // Posición de pie sobre el apron de concreto (Y = 0.8 m) frente al Atlantis en escala real 1:1
  xrRigInitialPosition: [-30, 0.8, 52] as [number, number, number],
  xrRigInitialYawRad: -0.45,
} as const;
