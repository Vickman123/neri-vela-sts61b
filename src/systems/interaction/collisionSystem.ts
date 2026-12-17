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
 * Corredores físicos continuos:
 * 1) Rampa/escalera A <-> B (MLP_Access_Stairs_And_Bridge)
 * 2) Pasarela MLP <-> Base FSS (B)
 * 3) Escalera/acceso vertical FSS B <-> C
 */
export const MLP_RAMP_CORRIDOR = {
  minX: -14.0,
  maxX: -7.0,
  topZ: 21.5,
  bottomZ: 33.5,
} as const;

export const FSS_BRIDGE_CORRIDOR = {
  minX: -24.5,
  maxX: -18.0,
  minZ: -13.0,
  maxZ: -7.5,
} as const;

export const FSS_STAIR_CORRIDOR = {
  minX: -24.5,
  maxX: -18.5,
  bottomZ: -12.0,
  topZ: 2.0,
} as const;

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
    if (tempBox.min.y > 14) return;

    colliders.push({
      name: obj.name,
      minX: tempBox.min.x,
      maxX: tempBox.max.x,
      minZ: tempBox.min.z,
      maxZ: tempBox.max.z,
    });
  });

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

export function isInMLPRamp(x: number, z: number): boolean {
  return (
    x >= MLP_RAMP_CORRIDOR.minX &&
    x <= MLP_RAMP_CORRIDOR.maxX &&
    z >= MLP_RAMP_CORRIDOR.topZ &&
    z <= MLP_RAMP_CORRIDOR.bottomZ
  );
}

export function isInFSSBridge(x: number, z: number): boolean {
  return (
    x >= FSS_BRIDGE_CORRIDOR.minX &&
    x <= FSS_BRIDGE_CORRIDOR.maxX &&
    z >= FSS_BRIDGE_CORRIDOR.minZ &&
    z <= FSS_BRIDGE_CORRIDOR.maxZ
  );
}

export function isInFSSStairs(x: number, z: number): boolean {
  return (
    x >= FSS_STAIR_CORRIDOR.minX &&
    x <= FSS_STAIR_CORRIDOR.maxX &&
    z >= FSS_STAIR_CORRIDOR.bottomZ &&
    z <= FSS_STAIR_CORRIDOR.topZ
  );
}

/**
 * Devuelve 'W — SUBIR' cuando el usuario se aproxima o está en una escalera de ascenso.
 */
export function getStairProximityPrompt(
  x: number,
  z: number,
  level: ObservationLevelId
): string | null {
  if (level === 'A') {
    const nearMLPRamp =
      x >= MLP_RAMP_CORRIDOR.minX - 3 &&
      x <= MLP_RAMP_CORRIDOR.maxX + 3 &&
      z >= MLP_RAMP_CORRIDOR.topZ &&
      z <= MLP_RAMP_CORRIDOR.bottomZ + 5;
    if (nearMLPRamp) return 'W — SUBIR';
  }
  if (level === 'B') {
    const nearFSSAccess =
      x >= FSS_STAIR_CORRIDOR.minX - 2 &&
      x <= -15.5 &&
      z >= FSS_STAIR_CORRIDOR.bottomZ - 3 &&
      z <= FSS_STAIR_CORRIDOR.topZ;
    if (nearFSSAccess) return 'W — SUBIR';
  }
  return null;
}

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
 * Resuelve movimiento físico continuo entre Terreno (A) -> Escaleras MLP -> Cubierta MLP-2 (B)
 * -> Pasarela FSS -> Escalera vertical FSS -> Torre FSS (C).
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  nextX: number,
  nextZ: number,
  colliders: Box2DBounds[],
  level: ObservationLevelId = 'A'
): { x: number; z: number; collided: boolean; nextLevel?: ObservationLevelId } {
  const inMLPRamp = isInMLPRamp(nextX, nextZ) || isInMLPRamp(currentX, currentZ);

  // Nivel A <-> Rampa MLP-2
  if (level === 'A' && inMLPRamp) {
    const x = Math.max(MLP_RAMP_CORRIDOR.minX, Math.min(MLP_RAMP_CORRIDOR.maxX, nextX));
    const z = Math.max(EXPLORATION_LIMITS.minZ, Math.min(EXPLORATION_LIMITS.maxZ, nextZ));
    if (z <= MLP_RAMP_CORRIDOR.topZ) {
      return { x, z, collided: false, nextLevel: 'B' };
    }
    return { x, z, collided: false };
  }

  // Nivel B (Cubierta MLP-2) <-> Pasarela y Escalera FSS -> Nivel C
  if (level === 'B') {
    const b = OBSERVATION_LEVELS.B.walkBounds!;

    // Bajar de vuelta por rampa MLP-2 hacia Nivel A
    if (inMLPRamp && nextZ > b.maxZ) {
      const x = Math.max(MLP_RAMP_CORRIDOR.minX, Math.min(MLP_RAMP_CORRIDOR.maxX, nextX));
      return { x, z: nextZ, collided: false, nextLevel: 'A' };
    }

    // Cruzar por la pasarela hacia la escalera vertical FSS
    if (isInFSSBridge(nextX, nextZ) || isInFSSBridge(currentX, currentZ)) {
      const x = Math.max(FSS_BRIDGE_CORRIDOR.minX, Math.min(b.maxX, nextX));
      const z = Math.max(FSS_BRIDGE_CORRIDOR.minZ, Math.min(FSS_BRIDGE_CORRIDOR.maxZ, nextZ));
      return { x, z, collided: false };
    }

    // Ascender por la escalera vertical FSS hacia Nivel C
    if (isInFSSStairs(nextX, nextZ) || isInFSSStairs(currentX, currentZ)) {
      const x = Math.max(FSS_STAIR_CORRIDOR.minX, Math.min(FSS_STAIR_CORRIDOR.maxX, nextX));
      const z = Math.max(FSS_STAIR_CORRIDOR.bottomZ, Math.min(FSS_STAIR_CORRIDOR.topZ + 1, nextZ));
      if (z >= FSS_STAIR_CORRIDOR.topZ) {
        return { x: -18.5, z: 2.0, collided: false, nextLevel: 'C' };
      }
      return { x, z, collided: false };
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

  // Nivel C (Torre FSS) <-> Descenso por escalera FSS hacia Nivel B
  if (level === 'C') {
    const cBounds = OBSERVATION_LEVELS.C.walkBounds!;
    if (isInFSSStairs(nextX, nextZ) && nextZ < FSS_STAIR_CORRIDOR.topZ - 0.5) {
      const x = Math.max(FSS_STAIR_CORRIDOR.minX, Math.min(FSS_STAIR_CORRIDOR.maxX, nextX));
      const z = Math.max(FSS_STAIR_CORRIDOR.bottomZ, nextZ);
      if (z <= FSS_STAIR_CORRIDOR.bottomZ + 0.5) {
        return { x: -18.5, z: -10.5, collided: false, nextLevel: 'B' };
      }
      return { x, z, collided: false };
    }
    const x = Math.max(cBounds.minX, Math.min(cBounds.maxX, nextX));
    const z = Math.max(cBounds.minZ, Math.min(cBounds.maxZ, nextZ));
    return { x, z, collided: x !== nextX || z !== nextZ };
  }

  // Nivel A (Terreno y Apron)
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
 * Devuelve la altura continua del suelo bajo el usuario (terreno, rampas y plataformas).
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
  if (isInFSSStairs(x, z) && (level === 'B' || level === 'C')) {
    const t =
      (z - FSS_STAIR_CORRIDOR.bottomZ) /
      (FSS_STAIR_CORRIDOR.topZ - FSS_STAIR_CORRIDOR.bottomZ);
    const clampedT = Math.max(0, Math.min(1, t));
    return (
      OBSERVATION_LEVELS.B.floorY +
      clampedT * (OBSERVATION_LEVELS.C.floorY - OBSERVATION_LEVELS.B.floorY)
    );
  }
  if (isInFSSBridge(x, z) && level === 'B') {
    return OBSERVATION_LEVELS.B.floorY;
  }
  if (level !== 'A') {
    return OBSERVATION_LEVELS[level].floorY;
  }
  const inApron =
    Math.abs(x) <= EXPLORATION_LIMITS.apronHalfSize &&
    Math.abs(z) <= EXPLORATION_LIMITS.apronHalfSize;
  return inApron ? EXPLORATION_LIMITS.apronHeight : EXPLORATION_LIMITS.terrainHeight;
}
