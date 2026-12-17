/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';

export interface TeleportTarget {
  point: THREE.Vector3;
  valid: boolean;
}

const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

/**
 * Base para el sistema futuro de teletransporte en WebXR.
 * Calcula la intersección de un rayo de controlador contra el plano del terreno (Y = 0).
 */
export function computeGroundTeleportPoint(
  ray: THREE.Ray,
  maxDistance = 120
): TeleportTarget | null {
  const hit = new THREE.Vector3();
  const intersected = ray.intersectPlane(groundPlane, hit);
  if (!intersected) return null;

  const distance = ray.origin.distanceTo(hit);
  return {
    point: hit,
    valid: distance > 0.5 && distance <= maxDistance,
  };
}
