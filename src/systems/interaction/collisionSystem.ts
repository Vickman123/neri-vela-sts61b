/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';
import type { ObservationLevelId } from '@/app/store';
import { OBSERVATION_LEVELS } from './verticalAccess';

export interface Box2DBounds {
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const EXPLORATION_LIMITS = {
  minX: -120,
  maxX: 120,
  minZ: -120,
  maxZ: 120,
  apronHalfSize: 60,
  apronHeight: 0.8,
  terrainHeight: 0.0,
  eyeHeight: 1.72,
  playerRadius: 0.9,
} as const;

/**
 * Nombres de mallas estructurales principales del complejo LC-39A que bloquean el paso.
 */
const COLLIDER_OBJECT_PREFIXES = [
  'MLP_Deck',
  'MLP_Pedestal',
  'FSS_Modular_Structure',
  'FSS_Concrete_Foundation',
  'RSS_Support_Tower',
  'RSS_Payload_Changeout_Room',
  'FlameTrench_Wall',
  'Flame_Deflector',
  'LH2_Storage_Sphere',
  'LH2_Support_Base',
  'LOX_Storage_Sphere',
  'LOX_Support_Base',
  'Atlantis_',
  'ET_',
  'SRB_',
];

/**
 * Extrae cajas AABB 2D (XZ) una sola vez al cargar el GLB para colisiones O(N)
 * sin asignaciones por frame (compatible con 72-90 FPS en Meta Quest 3S).
 */
export function buildStructuralColliders(root: THREE.Object3D): Box2DBounds[] {
  const colliders: Box2DBounds[] = [];
  const tempBox = new THREE.Box3();

  root.updateMatrixWorld(true);
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const matched = COLLIDER_OBJECT_PREFIXES.some((prefix) => obj.name.startsWith(prefix));
    if (!matched) return;

    tempBox.setFromObject(obj);
    if (tempBox.isEmpty()) return;

    // Ignorar estructuras muy por encima del nivel del usuario (ej. brazos superiores)
    if (tempBox.min.y > 14) return;

    colliders.push({
      name: obj.name,
      minX: tempBox.min.x,
      maxX: tempBox.max.x,
      minZ: tempBox.min.z,
      maxZ: tempBox.max.z,
    });
  });

  // Caja unificada de seguridad alrededor del conjunto MLP + torre FSS/RSS si no hubiera prefijos exactos
  if (colliders.length === 0) {
    colliders.push({
      name: 'MLP_Fallback_Bounds',
      minX: -22,
      maxX: 22,
      minZ: -25,
      maxZ: 25,
    });
  }

  return colliders;
}

/**
 * Verifica si un punto (x, z) es seguro (dentro de límites y fuera de colisionadores).
 */
export function isPositionWalkable(
  x: number,
  z: number,
  colliders: Box2DBounds[],
  radius = EXPLORATION_LIMITS.playerRadius
): boolean {
  if (
    x < EXPLORATION_LIMITS.minX ||
    x > EXPLORATION_LIMITS.maxX ||
    z < EXPLORATION_LIMITS.minZ ||
    z > EXPLORATION_LIMITS.maxZ
  ) {
    return false;
  }

  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    if (
      x + radius > c.minX &&
      x - radius < c.maxX &&
      z + radius > c.minZ &&
      z - radius < c.maxZ
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Resuelve movimiento con deslizamiento por ejes (X luego Z) evitando atravesar estructuras.
 */
export const MLP_RAMP_CORRIDOR = {
  minX: -14.0,
  maxX: -7.0,
  topZ: 21.5,
  bottomZ: 33.5,
} as const;

export function isInMLPRamp(x: number, z: number): boolean {
  return (
    x >= MLP_RAMP_CORRIDOR.minX &&
    x <= MLP_RAMP_CORRIDOR.maxX &&
    z >= MLP_RAMP_CORRIDOR.topZ &&
    z <= MLP_RAMP_CORRIDOR.bottomZ
  );
}

/**
 * Resuelve movimiento con deslizamiento por ejes y acceso físico por la rampa/escalera de MLP-2.
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  nextX: number,
  nextZ: number,
  colliders: Box2DBounds[],
  level: ObservationLevelId = 'A'
): { x: number; z: number; collided: boolean; nextLevel?: ObservationLevelId } {
  const inRamp = isInMLPRamp(nextX, nextZ) || isInMLPRamp(currentX, currentZ);

  if (level === 'A' && inRamp) {
    const x = Math.max(MLP_RAMP_CORRIDOR.minX, Math.min(MLP_RAMP_CORRIDOR.maxX, nextX));
    const z = Math.max(EXPLORATION_LIMITS.minZ, Math.min(EXPLORATION_LIMITS.maxZ, nextZ));
    if (z <= MLP_RAMP_CORRIDOR.topZ) {
      return { x, z, collided: false, nextLevel: 'B' };
    }
    return { x, z, collided: false };
  }

  const levelDef = OBSERVATION_LEVELS[level];
  if (levelDef.walkBounds) {
    const b = levelDef.walkBounds;
    if (level === 'B' && inRamp && nextZ > b.maxZ) {
      const x = Math.max(MLP_RAMP_CORRIDOR.minX, Math.min(MLP_RAMP_CORRIDOR.maxX, nextX));
      return { x, z: nextZ, collided: false, nextLevel: 'A' };
    }
    const x = Math.max(b.minX, Math.min(b.maxX, nextX));
    const z = Math.max(b.minZ, Math.min(b.maxZ, nextZ));
    const hitsShuttle = colliders.some(
      (c) =>
        (c.name.startsWith('Atlantis_') ||
          c.name.startsWith('ET_') ||
          c.name.startsWith('SRB_')) &&
        x + EXPLORATION_LIMITS.playerRadius > c.minX &&
        x - EXPLORATION_LIMITS.playerRadius < c.maxX &&
        z + EXPLORATION_LIMITS.playerRadius > c.minZ &&
        z - EXPLORATION_LIMITS.playerRadius < c.maxZ
    );
    if (hitsShuttle) {
      return { x: currentX, z: currentZ, collided: true };
    }
    return { x, z, collided: x !== nextX || z !== nextZ };
  }

  const clampedX = Math.max(EXPLORATION_LIMITS.minX, Math.min(EXPLORATION_LIMITS.maxX, nextX));
  const clampedZ = Math.max(EXPLORATION_LIMITS.minZ, Math.min(EXPLORATION_LIMITS.maxZ, nextZ));

  let outX = currentX;
  let outZ = currentZ;
  let collided = clampedX !== nextX || clampedZ !== nextZ;

  if (isPositionWalkable(clampedX, outZ, colliders)) {
    outX = clampedX;
  } else {
    collided = true;
  }

  if (isPositionWalkable(outX, clampedZ, colliders)) {
    outZ = clampedZ;
  } else {
    collided = true;
  }

  return { x: outX, z: outZ, collided };
}

/**
 * Devuelve la altura del suelo bajo el usuario (incluyendo ascenso gradual por la rampa MLP-2).
 */
export function getGroundHeightAt(
  x: number,
  z: number,
  level: ObservationLevelId = 'A'
): number {
  if (isInMLPRamp(x, z)) {
    const t =
      (MLP_RAMP_CORRIDOR.bottomZ - z) /
      (MLP_RAMP_CORRIDOR.bottomZ - MLP_RAMP_CORRIDOR.topZ);
    const clampedT = Math.max(0, Math.min(1, t));
    return (
      EXPLORATION_LIMITS.apronHeight +
      clampedT * (OBSERVATION_LEVELS.B.floorY - EXPLORATION_LIMITS.apronHeight)
    );
  }
  if (level !== 'A') {
    return OBSERVATION_LEVELS[level].floorY;
  }
  const inApron =
    Math.abs(x) <= EXPLORATION_LIMITS.apronHalfSize &&
    Math.abs(z) <= EXPLORATION_LIMITS.apronHalfSize;
  return inApron ? EXPLORATION_LIMITS.apronHeight : EXPLORATION_LIMITS.terrainHeight;
}
