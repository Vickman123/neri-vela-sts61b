/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';
import type { ElevatorPhase, ElevatorSystemState, InteriorDeckId, ObservationLevelId } from '@/app/store';

export function mapElevatorPhaseToSystemState(phase: ElevatorPhase): ElevatorSystemState {
  switch (phase) {
    case 'OPENING':
      return 'DOORS_OPENING';
    case 'CLOSING':
      return 'DOORS_CLOSING';
    case 'MOVING':
      return 'MOVING';
    case 'ARRIVED':
      return 'ARRIVING';
    case 'CLOSED':
    case 'OPEN':
    case 'OCCUPIED':
    case 'EXIT':
    default:
      return 'IDLE';
  }
}
import { OBSERVATION_LEVELS } from './verticalAccess';

export interface Box2DBounds {
  name: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
}

export const EXPLORATION_LIMITS = {
  minX: -120,
  maxX: 120,
  minZ: -120,
  maxZ: 120,
  apronHalfX: 65,
  apronHalfZ: 55,
  apronHeight: 0.8,
  terrainHeight: 0.0,
  eyeHeight: 1.72,
  playerRadius: 0.82,
} as const;

/**
 * Escalera industrial v18 en flanco Este despejado de MLP-2 (Three.js Z = -Blender Y):
 * - Tramo 1: X [23.1, 25.3], Z [+4.5 -> -4.5], Y: 0.80 -> 6.20 m
 * - Descanso intermedio: X [20.8, 25.4], Z [-7.0, -4.5], Y: 6.20 m
 * - Tramo 2: X [20.8, 22.9], Z [-4.5 -> +4.5], Y: 6.20 -> 11.60 m
 * - Plataforma superior: X [20.0, 23.0], Z [+4.5, +6.8], Y: 11.60 m
 */
export const V18_EAST_STAIRS = {
  flight1: { minX: 23.0, maxX: 25.3, zStart: 4.5, zEnd: -4.5, yStart: 0.8, yEnd: 6.2 },
  landing: { minX: 20.8, maxX: 25.4, minZ: -7.0, maxZ: -4.5, y: 6.2 },
  flight2: { minX: 20.8, maxX: 23.0, zStart: -4.5, zEnd: 4.5, yStart: 6.2, yEnd: 11.6 },
  topLanding: { minX: 20.0, maxX: 23.0, minZ: 4.5, maxZ: 6.8, y: 11.6 },
} as const;

/**
 * Elevador industrial tipo C v18 adosado al flanco de FSS (Three.js Z = -Blender Y):
 * - Cabina interior: X [-24.3, -21.4], Z [2.0, 5.0]
 * - Vestíbulo Nivel A: X [-21.4, -19.0], Z [1.8, 5.2], Y = 0.8 m
 * - Pasarela Nivel B: X [-21.4, -20.0], Z [1.8, 5.2], Y = 11.6 m
 * - Plataforma Nivel C + OAA + White Room: Y = 42.0 m
 */
export const V18_ELEVATOR = {
  cabin: { minX: -24.25, maxX: -21.3, minZ: 1.95, maxZ: 5.05, centerX: -22.9, centerZ: 3.5 },
  doorway: { minZ: 1.95, maxZ: 5.05, thresholdX: -21.3 },
  shaft: { minX: -24.85, maxX: -21.3, minZ: 1.65, maxZ: 5.35 },
  vestibule: { minX: -21.3, maxX: -18.5, minZ: 1.6, maxZ: 5.4 },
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
      minY: tempBox.min.y,
    });
  });

  return colliders;
}

export function isInFlight1(x: number, z: number): boolean {
  const f = V18_EAST_STAIRS.flight1;
  return x >= f.minX && x <= f.maxX && z >= f.zEnd && z <= f.zStart;
}

export function isInMidLanding(x: number, z: number): boolean {
  const l = V18_EAST_STAIRS.landing;
  return x >= l.minX && x <= l.maxX && z >= l.minZ && z <= l.maxZ;
}

export function isInFlight2(x: number, z: number): boolean {
  const f = V18_EAST_STAIRS.flight2;
  return x >= f.minX && x <= f.maxX && z >= f.zStart && z <= f.zEnd;
}

export function isInTopLanding(x: number, z: number): boolean {
  const t = V18_EAST_STAIRS.topLanding;
  return x >= t.minX && x <= t.maxX && z >= t.minZ && z <= t.maxZ;
}

export function isInEastStairTower(x: number, z: number): boolean {
  return isInFlight1(x, z) || isInMidLanding(x, z) || isInFlight2(x, z) || isInTopLanding(x, z);
}

export function isInElevatorCabin(x: number, z: number): boolean {
  const c = V18_ELEVATOR.cabin;
  return x >= c.minX && x <= c.maxX && z >= c.minZ && z <= c.maxZ;
}

export function isNearElevatorDoor(x: number, z: number): boolean {
  if (isInElevatorCabin(x, z)) return true;
  const v = V18_ELEVATOR.vestibule;
  return x >= v.minX && x <= v.maxX && z >= v.minZ && z <= v.maxZ;
}

function toWhiteRoomLocal(x: number, z: number): { lx: number; lt: number } {
  const dx = x - -3.581;
  const dz = z - 4.136;
  return {
    lx: dx * 0.915 + dz * 0.4032,
    lt: dx * 0.4038 + dz * -0.9148,
  };
}

export function isNearAtlantisBoardingDoor(x: number, z: number, level: ObservationLevelId): boolean {
  if (level !== 'C') return false;
  const { lx, lt } = toWhiteRoomLocal(x, z);
  return lx >= 0.0 && lx <= 1.65 && Math.abs(lt) <= 1.0;
}

export function isInAtlantisVestibule(x: number, z: number, level: ObservationLevelId): boolean {
  if (level !== 'C') return false;
  const { lx, lt } = toWhiteRoomLocal(x, z);
  return lx >= 0.25 && lx <= 3.65 && Math.abs(lt) <= 1.05;
}

export function isInLevelCWalkway(
  x: number,
  z: number,
  boardingDoorOpen = false,
  oaaDeployFactor = 1
): boolean {
  // V18_Elev_Lobby_C: X [-21.35, -17.5], Z [-1.6, 5.2]
  if (x >= -21.35 && x <= -17.5 && z >= -1.6 && z <= 5.2) return true;
  // STS61B_Access_Bypass_Deck (Z_3js = -Y_bl): X [-17.62, -14.40], Z [-0.70, 2.00]
  if (x >= -17.62 && x <= -14.4 && z >= -0.7 && z <= 2.0) return true;
  // Sólo permitir cruzar el brazo OAA y entrar al White Room si está completamente DESPLEGADO
  if (oaaDeployFactor < 0.96) return false;
  // Brazo diagonal real FSS_Orbiter_Access_Arm: (-18.96, -1.66) -> (-3.04, +3.26)
  if (x >= -18.96 && x <= -3.5) {
    const t = (x + 18.96) / 15.92;
    const zCenter = -1.66 + t * 4.92;
    if (Math.abs(z - zCenter) <= 1.05) return true;
  }
  // White Room accesible hasta la escotilla física del Atlantis (lx <= 1.00)
  const { lx, lt } = toWhiteRoomLocal(x, z);
  if (lx >= -1.2 && lx <= 1.0 && Math.abs(lt) <= 0.85) return true;
  // Interior del Atlantis (sólo accesible cuando STS61B_Hatch_Leaf está abierta)
  if (boardingDoorOpen && lx > 1.0 && lx <= 3.55 && Math.abs(lt) <= 0.85) return true;
  return false;
}

export function isInElevatorDoorway(z: number): boolean {
  return z >= V18_ELEVATOR.doorway.minZ && z <= V18_ELEVATOR.doorway.maxZ;
}

export function isInsideShaftBounds(x: number, z: number): boolean {
  const s = V18_ELEVATOR.shaft;
  return x >= s.minX && x <= s.maxX && z >= s.minZ && z <= s.maxZ;
}

export function getContextualPrompt(
  x: number,
  z: number,
  level: ObservationLevelId,
  elevatorMoving: boolean,
  boardingDoorOpen = false,
  elevatorPhase: ElevatorPhase = 'CLOSED',
  elevatorFloor: ObservationLevelId = 'A',
  elevatorRiding = false
): string | null {
  if (elevatorMoving) return null;
  if (isNearAtlantisBoardingDoor(x, z, level)) {
    return boardingDoorOpen ? '[E] CERRAR ESCOTILLA' : '[E] ABRIR ESCOTILLA';
  }
  if (elevatorRiding || isInElevatorCabin(x, z)) {
    if (elevatorFloor === 'A') return 'Panel físico interior: Clic en ↑ SUBIR';
    if (elevatorFloor === 'C') return 'Panel físico interior: Clic en ↓ BAJAR';
    return 'Panel físico interior: Clic en ↑ SUBIR / ↓ BAJAR';
  }
  if (isNearElevatorDoor(x, z)) {
    if (elevatorFloor !== level) {
      return '[E] LLAMAR ELEVADOR';
    }
    if (elevatorPhase === 'CLOSED' || elevatorPhase === 'EXIT') {
      return '[E] ABRIR ELEVADOR';
    }
    if (elevatorPhase === 'OPEN') {
      return 'Entra a la cabina del elevador';
    }
  }
  if (isInFlight1(x, z) || isInMidLanding(x, z) || isInFlight2(x, z)) {
    return level === 'A' ? 'W · Subir escaleras' : 'S · Bajar escaleras';
  }
  if (level === 'A' && x >= 22.0 && x <= 26.5 && z >= 3.5 && z <= 7.5) {
    return 'W · Subir escaleras';
  }
  if (level === 'B' && isInTopLanding(x, z)) {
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
    // En Nivel A (Y = 0.8 m) las estructuras elevadas (> 2.8 m, p. ej. MLP_Deck_West) pasan por encima
    if (c.minY > 2.8) continue;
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

export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  nextX: number,
  nextZ: number,
  colliders: Box2DBounds[],
  level: ObservationLevelId,
  elevatorFloor: ObservationLevelId,
  elevatorDoorsOpen: boolean,
  elevatorMoving: boolean,
  boardingDoorOpen = false,
  elevatorDoorFactor = 1,
  oaaDeployFactor = 1
): MovementResult {
  const canPassDoor =
    !elevatorMoving &&
    elevatorDoorsOpen &&
    elevatorDoorFactor >= 0.85 &&
    elevatorFloor === level;

  // Dentro de la cabina del elevador (paredes y puerta separadas)
  if (isInElevatorCabin(currentX, currentZ)) {
    const c = V18_ELEVATOR.cabin;
    if (canPassDoor && nextX > c.maxX && isInElevatorDoorway(nextZ)) {
      return { x: nextX, z: nextZ, collided: false, ridingElevator: false };
    }
    const x = Math.max(c.minX + 0.3, Math.min(c.maxX - 0.05, nextX));
    const z = Math.max(c.minZ + 0.3, Math.min(c.maxZ - 0.3, nextZ));
    return { x, z, collided: x !== nextX || z !== nextZ, ridingElevator: true };
  }

  if (elevatorMoving) {
    return { x: currentX, z: currentZ, collided: false, ridingElevator: false };
  }

  // Torre de escaleras Este (A <-> B)
  if (isInEastStairTower(currentX, currentZ) || (level === 'A' && isInFlight1(nextX, nextZ))) {
    const f1 = V18_EAST_STAIRS.flight1;
    // Salir de base Tramo 1 hacia Apron (Nivel A)
    if (isInFlight1(currentX, currentZ) && nextZ > f1.zStart) {
      return { x: nextX, z: nextZ, collided: false, nextLevel: 'A' };
    }
    // Salir de Plataforma Superior hacia cubierta MLP-2 (Nivel B)
    if (isInTopLanding(currentX, currentZ) && nextX < 20.0) {
      return { x: nextX, z: nextZ, collided: false, nextLevel: 'B' };
    }
    if (isInEastStairTower(nextX, nextZ)) {
      return { x: nextX, z: nextZ, collided: false };
    }
    return { x: currentX, z: currentZ, collided: true };
  }

  // Nivel B (Cubierta MLP-2 + Pasarela Oeste hacia Elevador)
  if (level === 'B') {
    const b = OBSERVATION_LEVELS.B.walkBounds!;

    // Entrar al vano Este para bajar escaleras hacia Nivel A
    if (isInTopLanding(nextX, nextZ)) {
      return { x: nextX, z: nextZ, collided: false };
    }

    // Cruzar por pasarela oeste (-21.4..-20.0, Z 1.8..5.2) hacia elevador FSS
    if (nextX < b.minX && nextZ >= 1.8 && nextZ <= 5.2) {
      if (canPassDoor && isInElevatorCabin(nextX, nextZ) && isInElevatorDoorway(nextZ)) {
        return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
      }
      if (nextX >= -21.3) {
        return { x: nextX, z: nextZ, collided: false };
      }
      return { x: currentX, z: currentZ, collided: true };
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

  // Nivel C (Lobby C -> Orbiter Access Arm -> White Room)
  if (level === 'C') {
    if (canPassDoor && isInElevatorCabin(nextX, nextZ) && isInElevatorDoorway(nextZ)) {
      return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
    }
    if (isInLevelCWalkway(nextX, nextZ, boardingDoorOpen, oaaDeployFactor)) {
      return { x: nextX, z: nextZ, collided: false };
    }
    // Deslizamiento por eje en Nivel C
    if (isInLevelCWalkway(nextX, currentZ, boardingDoorOpen, oaaDeployFactor)) {
      return { x: nextX, z: currentZ, collided: true };
    }
    if (isInLevelCWalkway(currentX, nextZ, boardingDoorOpen, oaaDeployFactor)) {
      return { x: currentX, z: nextZ, collided: true };
    }
    return { x: currentX, z: currentZ, collided: true };
  }

  // Nivel A (Terreno y Apron)
  if (canPassDoor && isInElevatorCabin(nextX, nextZ) && isInElevatorDoorway(nextZ)) {
    return { x: nextX, z: nextZ, collided: false, ridingElevator: true };
  }

  const clampedX = Math.max(EXPLORATION_LIMITS.minX, Math.min(EXPLORATION_LIMITS.maxX, nextX));
  const clampedZ = Math.max(EXPLORATION_LIMITS.minZ, Math.min(EXPLORATION_LIMITS.maxZ, nextZ));

  let outX = currentX;
  let outZ = currentZ;
  let collided = clampedX !== nextX || clampedZ !== nextZ;

  if (!isInsideShaftBounds(clampedX, outZ) && isPositionWalkable(clampedX, outZ, colliders)) {
    outX = clampedX;
  } else {
    collided = true;
  }

  if (!isInsideShaftBounds(outX, clampedZ) && isPositionWalkable(outX, clampedZ, colliders)) {
    outZ = clampedZ;
  } else {
    collided = true;
  }

  return { x: outX, z: outZ, collided };
}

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
    const f = V18_EAST_STAIRS.flight1;
    const t = Math.max(0, Math.min(1, (f.zStart - z) / (f.zStart - f.zEnd)));
    return f.yStart + t * (f.yEnd - f.yStart);
  }
  if (isInMidLanding(x, z)) {
    return V18_EAST_STAIRS.landing.y;
  }
  if (isInFlight2(x, z)) {
    const f = V18_EAST_STAIRS.flight2;
    const t = Math.max(0, Math.min(1, (z - f.zStart) / (f.zEnd - f.zStart)));
    return f.yStart + t * (f.yEnd - f.yStart);
  }
  if (isInTopLanding(x, z)) {
    return V18_EAST_STAIRS.topLanding.y;
  }
  if (level !== 'A') {
    return OBSERVATION_LEVELS[level].floorY;
  }
  const inApron =
    Math.abs(x) <= EXPLORATION_LIMITS.apronHalfX &&
    Math.abs(z) <= EXPLORATION_LIMITS.apronHalfZ;
  return inApron ? EXPLORATION_LIMITS.apronHeight : EXPLORATION_LIMITS.terrainHeight;
}

export const ATLANTIS_INTERIOR_SPAWN = [-1.45, 41.92, 4.7] as const;
export const ATLANTIS_EXTERIOR_RETURN = [-3.15, 41.92, 4.3] as const;

export function isPastAtlantisThreshold(x: number, z: number, level: ObservationLevelId): boolean {
  if (level !== 'C') return false;
  const { lx, lt } = toWhiteRoomLocal(x, z);
  return lx >= 1.12 && Math.abs(lt) <= 0.85;
}

export function isNearInteriorExitHatch(x: number, z: number, deck: InteriorDeckId): boolean {
  return deck === 'MIDDECK' && x <= -1.35 && z >= 4.05 && z <= 5.35;
}

export function isExitingInteriorThreshold(x: number, z: number, deck: InteriorDeckId): boolean {
  return deck === 'MIDDECK' && x <= -1.86 && z >= 4.15 && z <= 5.25;
}

export function isAtInterdeckLadder(x: number, z: number): boolean {
  return x >= -0.95 && x <= 0.3 && z >= 4.3 && z <= 5.45;
}

export function resolveInteriorMovement(
  _currentX: number,
  _currentZ: number,
  nextX: number,
  nextZ: number,
  deck: InteriorDeckId
): { x: number; z: number; collided: boolean } {
  if (deck === 'FLIGHT_DECK') {
    const x = Math.max(-1.58, Math.min(1.58, nextX));
    const z = Math.max(3.7, Math.min(5.15, nextZ));
    return { x, z, collided: x !== nextX || z !== nextZ };
  }
  // MIDDECK walkable bounds (clear of lockers Z<=3.68, dorsal wall Z>=6.0, airlock cylinder X>=0.32)
  const x = Math.max(-1.88, Math.min(0.3, nextX));
  const z = Math.max(3.72, Math.min(5.95, nextZ));
  return { x, z, collided: x !== nextX || z !== nextZ };
}

export function getInteriorGroundHeight(deck: InteriorDeckId): number {
  return deck === 'FLIGHT_DECK' ? 44.44 : 41.92;
}

export function getInteriorPrompt(x: number, z: number, deck: InteriorDeckId): string | null {
  if (isNearInteriorExitHatch(x, z, deck)) {
    return '[E] SALIR AL EXTERIOR';
  }
  if (isAtInterdeckLadder(x, z)) {
    return deck === 'MIDDECK' ? '[F] SUBIR AL FLIGHT DECK' : '[F] BAJAR AL MIDDECK';
  }
  if (deck === 'MIDDECK' && x >= 0.05 && z >= 4.2 && z <= 5.3) {
    return 'Airlock STS-61-B (1985) — Esclusa EVA';
  }
  return null;
}
