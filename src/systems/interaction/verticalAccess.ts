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
    position: [-12, 11.6, 20],
    lookAt: [0, 20, -2],
    walkBounds: { minX: -18.5, maxX: 18.5, minZ: -21.5, maxZ: 23.5 },
  },
  C: {
    id: 'C',
    label: 'Nivel C · Torre FSS (Cabina)',
    shortLabel: 'Nivel C · Torre FSS',
    floorY: 42.0,
    position: [-15.5, 42.0, 2.0],
    lookAt: [0, 41, 4],
    walkBounds: { minX: -22.2, maxX: -13.0, minZ: -10.5, maxZ: 4.5 },
  },
};
