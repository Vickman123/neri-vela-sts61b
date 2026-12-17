import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface XRControllersProps {
  onSelect?: (controllerIndex: number, ray: THREE.Ray) => void;
}

/**
 * Prepara los controladores WebXR (índices 0 y 1) con rayos de puntero discretos
 * y emite eventos select para futura interacción y teletransporte.
 */
export function XRControllers({ onSelect }: XRControllersProps) {
  const { gl, scene } = useThree();
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const root = groupRef.current;
    if (!root || !gl.xr.enabled) return;

    const controllers: THREE.XRTargetRaySpace[] = [];
    const cleanups: Array<() => void> = [];

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -8),
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
    });

    for (let i = 0; i < 2; i++) {
      const controller = gl.xr.getController(i);
      const rayLine = new THREE.Line(lineGeo, lineMat);
      rayLine.name = `XR_Controller_Ray_${i}`;
      controller.add(rayLine);
      root.add(controller);
      controllers.push(controller);

      const handleSelect = () => {
        if (!onSelect) return;
        const tempMatrix = new THREE.Matrix4().extractRotation(controller.matrixWorld);
        const origin = new THREE.Vector3().setFromMatrixPosition(controller.matrixWorld);
        const direction = new THREE.Vector3(0, 0, -1).applyMatrix4(tempMatrix).normalize();
        onSelect(i, new THREE.Ray(origin, direction));
      };

      controller.addEventListener('select', handleSelect);
      cleanups.push(() => {
        controller.removeEventListener('select', handleSelect);
        controller.remove(rayLine);
        root.remove(controller);
      });
    }

    return () => {
      for (const fn of cleanups) fn();
      lineGeo.dispose();
      lineMat.dispose();
    };
  }, [gl, scene, onSelect]);

  return <group ref={groupRef} name="XR_Controllers_Root" />;
}
