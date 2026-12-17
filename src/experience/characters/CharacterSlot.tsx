/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import type { CharacterSlotProps } from './characterTypes';

/**
 * Espacio reservado en la arquitectura para integrar posteriormente el modelo GLB/GLTF
 * independiente del Dr. Rodolfo Neri Vela (esqueleto, AnimationMixer, expresiones y diálogos).
 * No renderiza ningún personaje provisional en esta fase.
 */
export function CharacterSlot({ config }: CharacterSlotProps) {
  if (!config) {
    return null;
  }

  return null;
}
