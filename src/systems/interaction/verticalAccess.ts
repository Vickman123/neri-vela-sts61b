/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import type { ObservationLevelId } from '@/app/store';

export interface ObservationLevelDef {
  id: ObservationLevelId;
  label: string;
  shortLabel: string;
  floorY: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  walkBounds?: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export const OBSERVATION_LEVELS: Record<ObservationLevelId, ObservationLevelDef> = {
  A: {
    id: 'A',
    label: 'Nivel A · Terreno y Plataforma',
    shortLabel: 'Nivel A · Terreno',
    floorY: 0.8,
    position: [-28, 0.8, 48],
    lookAt: [0, 22, 0],
  },
  B: {
    id: 'B',
    label: 'Nivel B · Cubierta MLP-2',
    shortLabel: 'Nivel B · MLP-2',
    floorY: 11.6,
    position: [12, 11.6, 12],
    lookAt: [0, 20, -2],
    walkBounds: { minX: -20.0, maxX: 20.0, minZ: -23.0, maxZ: 23.0 },
  },
  C: {
    id: 'C',
    label: 'Nivel C · Torre FSS / White Room',
    shortLabel: 'Nivel C · Torre FSS',
    floorY: 42.0,
    position: [-19.4, 42.0, 2.0],
    lookAt: [-2, 42, 4],
    walkBounds: { minX: -21.2, maxX: -0.6, minZ: -3.2, maxZ: 6.3 },
  },
};
