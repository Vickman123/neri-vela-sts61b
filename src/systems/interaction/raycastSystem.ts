/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';

const raycaster = new THREE.Raycaster();

/**
 * Utilidad compartida de raycasting para interacción futura desde puntero de escritorio
 * o controladores WebXR sin crear instancias repetidas por frame.
 */
export function castRayAgainstObjects(
  ray: THREE.Ray,
  targets: THREE.Object3D[],
  recursive = true
): THREE.Intersection[] {
  raycaster.ray.copy(ray);
  return raycaster.intersectObjects(targets, recursive);
}
