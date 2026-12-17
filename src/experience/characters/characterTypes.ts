/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */

export type CharacterAnimationState = 'idle' | 'talking' | 'pointing' | 'saluting';

export interface CharacterConfig {
  id: string;
  modelPath: string;
  position: [number, number, number];
  rotationY: number;
  scale: number;
}

export interface CharacterExpressionState {
  activeMorphTarget: string | null;
  weight: number;
}

export interface CharacterDialogueCue {
  id: string;
  audioPath: string;
  subtitle: string;
  durationSec: number;
}

export interface CharacterSlotProps {
  config?: CharacterConfig | null;
  animationState?: CharacterAnimationState;
  expression?: CharacterExpressionState;
  activeDialogue?: CharacterDialogueCue | null;
}
