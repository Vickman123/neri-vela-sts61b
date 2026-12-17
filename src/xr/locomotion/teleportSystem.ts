/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';
import {
  EXPLORATION_LIMITS,
  getGroundHeightAt,
  isPositionWalkable,
  type Box2DBounds,
} from '@/systems/interaction/collisionSystem';

export interface TeleportTarget {
  point: THREE.Vector3;
  valid: boolean;
}

const apronPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -EXPLORATION_LIMITS.apronHeight);
const terrainPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -EXPLORATION_LIMITS.terrainHeight);
const tempHit = new THREE.Vector3();

/**
 * Calcula un punto seguro de teletransporte en VR respetando colisiones estructurales
 * y límites de exploración del complejo LC-39A (sin movimiento artificial que cause mareo).
 */
export function computeSafeVRTeleportPoint(
  ray: THREE.Ray,
  colliders: Box2DBounds[],
  maxDistance = 75
): TeleportTarget | null {
  if (ray.direction.y >= -0.02) return null;

  let intersected = ray.intersectPlane(apronPlane, tempHit);
  if (!intersected) {
    intersected = ray.intersectPlane(terrainPlane, tempHit);
  }
  if (!intersected) return null;

  const groundY = getGroundHeightAt(tempHit.x, tempHit.z);
  const hit = new THREE.Vector3(tempHit.x, groundY, tempHit.z);
  const distance = ray.origin.distanceTo(hit);
  const valid =
    distance >= 1.5 &&
    distance <= maxDistance &&
    isPositionWalkable(hit.x, hit.z, colliders);

  return { point: hit, valid };
}
