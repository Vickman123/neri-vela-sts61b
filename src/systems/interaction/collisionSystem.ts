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
  playerRadius: 0.85,
} as const;

/**
 * Torre de escaleras metálica en 2 tramos (ida y vuelta) en la esquina suroeste de MLP-2:
 * - Tramo 1: x [-14.2, -11.2], z [25.0 -> 33.0], Y: 0.8 m -> 6.2 m
 * - Descanso intermedio: x [-14.2, -7.8], z [33.0, 35.2], Y: 6.2 m
 * - Tramo 2: x [-10.8, -7.8], z [33.0 -> 23.5], Y: 6.2 m -> 11.6 m
 */
export const MLP_STAIR_TOWER = {
  flight1: { minX: -14.2, maxX: -11.2, minZ: 25.0, maxZ: 33.0, yStart: 0.8, yEnd: 6.2 },
  landing: { minX: -14.2, maxX: -7.8, minZ: 33.0, maxZ: 35.2, y: 6.2 },
  flight2: { minX: -10.8, maxX: -7.8, minZ: 23.5, maxZ: 33.0, yStart: 6.2, yEnd: 11.6 },
} as const;

/**
 * Pasarela metálica MLP-2 <-> Elevador industrial FSS (Y = 11.6 m)
 */
export const FSS_BRIDGE = {
  minX: -22.2,
  maxX: -18.0,
  minZ: -10.0,
  maxZ: -6.0,
} as const;

/**
 * Cabina del elevador industrial dentro de la estructura FSS
 */
export const FSS_ELEVATOR_CABIN = {
  minX: -25.4,
  maxX: -22.2,
  minZ: -9.8,
  maxZ: -6.2,
  centerX: -23.8,
  centerZ: -8.0,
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

export function isInFlight1(x: number, z: number): boolean {
  const f = MLP_STAIR_TOWER.flight1;
  return x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ;
}

export function isInMidLanding(x: number, z: number): boolean {
  const l = MLP_STAIR_TOWER.landing;
  return x >= l.minX && x <= l.maxX && z >= l.minZ && z <= l.maxZ;
}

export function isInFlight2(x: number, z: number): boolean {
  const f = MLP_STAIR_TOWER.flight2;
  return x >= f.minX && x <= f.maxX && z >= f.minZ && z <= f.maxZ;
}

export function isInMLPStairTower(x: number, z: number): boolean {
  return isInFlight1(x, z) || isInMidLanding(x, z) || isInFlight2(x, z);
}

export function isInFSSBridge(x: number, z: number): boolean {
  return x >= FSS_BRIDGE.minX && x <= FSS_BRIDGE.maxX && z >= FSS_BRIDGE.minZ && z <= FSS_BRIDGE.maxZ;
}

export function isInElevatorCabin(x: number, z: number): boolean {
  return (
    x >= FSS_ELEVATOR_CABIN.minX &&
    x <= FSS_ELEVATOR_CABIN.maxX &&
    z >= FSS_ELEVATOR_CABIN.minZ &&
    z <= FSS_ELEVATOR_CABIN.maxZ
  );
}

export function isNearElevatorDoor(x: number, z: number, level: ObservationLevelId): boolean {
  if (isInElevatorCabin(x, z)) return true;
  if (level === 'B' || level === 'C') {
    return x >= -22.5 && x <= -19.5 && z >= -10.5 && z <= -5.5;
  }
  if (level === 'A') {
    return x >= -26.5 && x <= -20.5 && z >= -11.0 && z <= -4.5;
  }
  return false;
}

/**
 * Indicadores contextuales discretos:
 * - 'E · Interactuar con elevador'
 * - 'W · Subir escaleras' / 'S · Bajar escaleras'
 */
export function getContextualPrompt(
  x: number,
  z: number,
  level: ObservationLevelId,
  elevatorMoving: boolean
): string | null {
  if (elevatorMoving) return null;
  if (isNearElevatorDoor(x, z, level)) {
    return 'E · Interactuar con elevador';
  }
  if (isInFlight1(x, z) || isInFlight2(x, z) || isInMidLanding(x, z)) {
    return level === 'A' ? 'W · Subir escaleras' : 'S · Bajar escaleras';
  }
  if (level === 'A' && x >= -15.5 && x <= -10.0 && z >= 23.0 && z <= 27.0) {
    return 'W · Subir escaleras';
  }
  if (level === 'B' && x >= -11.5 && x <= -7.0 && z >= 20.5 && z <= 24.5) {
    return 'S · Bajar escaleras';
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

export interface MovementResult {
  x: number;
  z: number;
  collided: boolean;
  nextLevel?: ObservationLevelId;
  ridingElevator?: boolean;
}

/**
 * Resuelve movimiento físico continuo sin teletransportaciones involuntarias.
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  nextX: number,
  nextZ: number,
  colliders: Box2DBounds[],
  level: ObservationLevelId,
  elevatorFloor: ObservationLevelId,
  elevatorDoorsOpen: boolean,
  elevatorMoving: boolean
): MovementResult {
  if (elevatorMoving) {
    return { x: currentX, z: currentZ, collided: false, ridingElevator: true };
  }

  const canEnterCabin = elevatorDoorsOpen && elevatorFloor === level;

  // Dentro de la cabina del elevador
  if (isInElevatorCabin(currentX, currentZ)) {
    if (!canEnterCabin) {
      const x = Math.max(FSS_ELEVATOR_CABIN.minX + 0.4, Math.min(FSS_ELEVATOR_CABIN.maxX - 0.4, nextX));
      const z = Math.max(FSS_ELEVATOR_CABIN.minZ + 0.4, Math.min(FSS_ELEVATOR_CABIN.maxZ - 0.4, nextZ));
      return { x, z, collided: x !== nextX || z !== nextZ, ridingElevator: true };
    }
    if (nextX <= FSS_ELEVATOR_CABIN.maxX && isInElevatorCabin(nextX, nextZ)) {
      return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
    }
    // Salir por puerta este hacia pasarela/plataforma
    if (nextX > FSS_ELEVATOR_CABIN.maxX && nextZ >= -9.8 && nextZ <= -6.2) {
      return { x: nextX, z: nextZ, collided: false, ridingElevator: false };
    }
    return { x: currentX, z: currentZ, collided: true, ridingElevator: true };
  }

  // Torre de escaleras 2 tramos (A <-> B)
  if (isInMLPStairTower(currentX, currentZ) || (level === 'A' && isInFlight1(nextX, nextZ))) {
    const f1 = MLP_STAIR_TOWER.flight1;
    const f2 = MLP_STAIR_TOWER.flight2;
    const l = MLP_STAIR_TOWER.landing;

    // Permitir salir por la base de Tramo 1 hacia Nivel A
    if (isInFlight1(currentX, currentZ) && nextZ < f1.minZ) {
      return { x: nextX, z: nextZ, collided: false, nextLevel: 'A' };
    }
    // Permitir salir por la cima de Tramo 2 hacia Nivel B (MLP-2)
    if (isInFlight2(currentX, currentZ) && nextZ < f2.minZ) {
      return { x: nextX, z: nextZ, collided: false, nextLevel: 'B' };
    }

    // Mantener dentro de los barandales de la torre de escaleras
    if (isInMidLanding(nextX, nextZ)) {
      return { x: nextX, z: nextZ, collided: false };
    }
    if (isInFlight1(nextX, nextZ) && (isInFlight1(currentX, currentZ) || isInMidLanding(currentX, currentZ) || level === 'A')) {
      return { x: nextX, z: nextZ, collided: false };
    }
    if (isInFlight2(nextX, nextZ) && (isInFlight2(currentX, currentZ) || isInMidLanding(currentX, currentZ) || level === 'B')) {
      return { x: nextX, z: nextZ, collided: false };
    }

    // Deslizamiento contra barandales
    const clampZ = Math.max(f2.minZ - 0.5, Math.min(l.maxZ - 0.4, nextZ));
    return { x: currentX, z: isInMLPStairTower(currentX, clampZ) ? clampZ : currentZ, collided: true };
  }

  // Nivel B (Cubierta MLP-2 + Pasarela FSS)
  if (level === 'B') {
    const b = OBSERVATION_LEVELS.B.walkBounds!;

    // Entrar a Tramo 2 para bajar hacia Nivel A
    if (isInFlight2(nextX, nextZ)) {
      return { x: nextX, z: nextZ, collided: false };
    }

    // Entrar a pasarela hacia elevador FSS
    if (isInFSSBridge(nextX, nextZ) || isInFSSBridge(currentX, currentZ)) {
      if (canEnterCabin && isInElevatorCabin(nextX, nextZ)) {
        return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
      }
      const x = Math.max(FSS_BRIDGE.minX + 0.3, Math.min(b.maxX, nextX));
      const z = Math.max(FSS_BRIDGE.minZ + 0.3, Math.min(FSS_BRIDGE.maxZ - 0.3, nextZ));
      return { x, z, collided: x !== nextX || z !== nextZ };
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

  // Nivel C (Torre FSS)
  if (level === 'C') {
    if (canEnterCabin && isInElevatorCabin(nextX, nextZ)) {
      return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
    }
    const cBounds = OBSERVATION_LEVELS.C.walkBounds!;
    const x = Math.max(cBounds.minX, Math.min(cBounds.maxX, nextX));
    const z = Math.max(cBounds.minZ, Math.min(cBounds.maxZ, nextZ));
    return { x, z, collided: x !== nextX || z !== nextZ };
  }

  // Nivel A (Terreno y Apron)
  if (canEnterCabin && isInElevatorCabin(nextX, nextZ)) {
    return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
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
 * Altura física continua del suelo bajo el usuario (terreno, torre de escaleras, pasarela o elevador).
 */
export function getGroundHeightAt(
  x: number,
  z: number,
  level: ObservationLevelId = 'A',
  elevatorY = 0.8,
  ridingElevator = false
): number {
  if (ridingElevator || isInElevatorCabin(x, z)) {
    return elevatorY;
  }
  if (isInFlight1(x, z)) {
    const f = MLP_STAIR_TOWER.flight1;
    const t = Math.max(0, Math.min(1, (z - f.minZ) / (f.maxZ - f.minZ)));
    return f.yStart + t * (f.yEnd - f.yStart);
  }
  if (isInMidLanding(x, z)) {
    return MLP_STAIR_TOWER.landing.y;
  }
  if (isInFlight2(x, z)) {
    const f = MLP_STAIR_TOWER.flight2;
    const t = Math.max(0, Math.min(1, (f.maxZ - z) / (f.maxZ - f.minZ)));
    return f.yStart + t * (f.yEnd - f.yStart);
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
