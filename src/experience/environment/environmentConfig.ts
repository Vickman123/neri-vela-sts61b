/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
export type EnvironmentQuality = 'low' | 'medium' | 'high';

export interface EnvironmentConfig {
  skyIntensity: number;
  skyZenithColor: string;
  skyMidColor: string;
  skyHorizonColor: string;
  cloudDensity: number;
  cloudHeight: number;
  cloudSpread: number;
  cloudSpeed: number;
  quality: EnvironmentQuality;
}

/**
 * Configuración inicial de día despejado en Kennedy Space Center, Florida.
 * Permite reducir o desactivar nubes en dispositivos de menor rendimiento.
 */
export const DEFAULT_ENVIRONMENT_CONFIG: EnvironmentConfig = {
  skyIntensity: 1.0,
  skyZenithColor: '#2563a8',
  skyMidColor: '#5b9bd5',
  skyHorizonColor: '#c4def2',
  cloudDensity: 0.7,
  cloudHeight: 155,
  cloudSpread: 460,
  cloudSpeed: 0.06,
  quality: 'high',
};
