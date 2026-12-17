/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { castRayAgainstObjects } from '@/systems/interaction/raycastSystem';

export interface XRControllersProps {
  onSelect?: (controllerIndex: number, ray: THREE.Ray, hitName: string | null) => void;
}

interface ControllerRuntime {
  controller: THREE.XRTargetRaySpace;
  grip: THREE.XRGripSpace;
  inputSource: XRInputSource | null;
  lastAxesX: number;
  lastAxesY: number;
  lastButtonsKey: string;
}

/**
 * Gestiona los dos controladores WebXR:
 * - Eventos connected / disconnected
 * - Identificación de botones y ejes (thumbsticks)
 * - Raycasting desde los controladores sin asignaciones por frame
 */
export function XRControllers({ onSelect }: XRControllersProps) {
  const { gl, scene } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const runtimesRef = useRef<ControllerRuntime[]>([]);
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const updateXRController = useAppStore((s) => s.updateXRController);

  // Objetos reutilizables para evitar GC pressure en Quest 3S
  const tempMatrixRef = useRef(new THREE.Matrix4());
  const tempOriginRef = useRef(new THREE.Vector3());
  const tempDirRef = useRef(new THREE.Vector3());
  const tempRayRef = useRef(new THREE.Ray());

  useEffect(() => {
    const root = groupRef.current;
    if (!root) return;

    const cleanups: Array<() => void> = [];
    const runtimes: ControllerRuntime[] = [];

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -10),
    ]);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });
    const gripGeo = new THREE.BoxGeometry(0.04, 0.04, 0.1);
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.5,
      metalness: 0.3,
    });

    for (let i = 0; i < 2; i++) {
      const controller = gl.xr.getController(i);
      const grip = gl.xr.getControllerGrip(i);

      const rayLine = new THREE.Line(lineGeo, lineMat);
      rayLine.name = `XR_Controller_Ray_${i}`;
      controller.add(rayLine);

      const gripMesh = new THREE.Mesh(gripGeo, gripMat);
      gripMesh.name = `XR_Controller_Grip_${i}`;
      grip.add(gripMesh);

      root.add(controller);
      root.add(grip);

      const runtime: ControllerRuntime = {
        controller,
        grip,
        inputSource: null,
        lastAxesX: 0,
        lastAxesY: 0,
        lastButtonsKey: '',
      };
      runtimes.push(runtime);

      const handleConnected = (event: { data: XRInputSource }) => {
        runtime.inputSource = event.data;
        updateXRController({
          index: i,
          connected: true,
          handedness: event.data.handedness ?? 'unknown',
          buttonsPressed: [],
          axes: [0, 0],
        });
      };

      const handleDisconnected = () => {
        runtime.inputSource = null;
        updateXRController({
          index: i,
          connected: false,
          handedness: 'unknown',
          buttonsPressed: [],
          axes: [0, 0],
        });
      };

      const handleSelect = () => {
        tempMatrixRef.current.extractRotation(controller.matrixWorld);
        tempOriginRef.current.setFromMatrixPosition(controller.matrixWorld);
        tempDirRef.current.set(0, 0, -1).applyMatrix4(tempMatrixRef.current).normalize();
        tempRayRef.current.set(tempOriginRef.current, tempDirRef.current);

        const hits = castRayAgainstObjects(tempRayRef.current, scene.children, true);
        const firstHit = hits.find((h) => !h.object.name.startsWith('XR_Controller_'));
        onSelect?.(i, tempRayRef.current, firstHit ? firstHit.object.name || null : null);
      };

      controller.addEventListener('connected', handleConnected as unknown as () => void);
      controller.addEventListener('disconnected', handleDisconnected);
      controller.addEventListener('select', handleSelect);

      cleanups.push(() => {
        controller.removeEventListener('connected', handleConnected as unknown as () => void);
        controller.removeEventListener('disconnected', handleDisconnected);
        controller.removeEventListener('select', handleSelect);
        controller.remove(rayLine);
        grip.remove(gripMesh);
        root.remove(controller);
        root.remove(grip);
      });
    }

    runtimesRef.current = runtimes;

    return () => {
      runtimesRef.current = [];
      for (const fn of cleanups) fn();
      lineGeo.dispose();
      lineMat.dispose();
      gripGeo.dispose();
      gripMat.dispose();
    };
  }, [gl, scene, onSelect, updateXRController]);

  useFrame(() => {
    if (!xrSessionActive) return;

    for (let i = 0; i < runtimesRef.current.length; i++) {
      const rt = runtimesRef.current[i];
      const gp = rt.inputSource?.gamepad;
      if (!gp) continue;

      // Quest Touch Plus expone el thumbstick en axes[2..3] (fallback a [0..1])
      const ax = gp.axes.length >= 4 ? gp.axes[2] : (gp.axes[0] ?? 0);
      const ay = gp.axes.length >= 4 ? gp.axes[3] : (gp.axes[1] ?? 0);
      const pressed: number[] = [];
      for (let b = 0; b < gp.buttons.length; b++) {
        if (gp.buttons[b]?.pressed) pressed.push(b);
      }
      const key = pressed.join(',');

      if (
        Math.abs(ax - rt.lastAxesX) > 0.08 ||
        Math.abs(ay - rt.lastAxesY) > 0.08 ||
        key !== rt.lastButtonsKey
      ) {
        rt.lastAxesX = ax;
        rt.lastAxesY = ay;
        rt.lastButtonsKey = key;
        updateXRController({
          index: i,
          connected: true,
          handedness: rt.inputSource?.handedness ?? 'unknown',
          buttonsPressed: pressed,
          axes: [Number(ax.toFixed(2)), Number(ay.toFixed(2))],
        });
      }
    }
  });

  return <group ref={groupRef} name="XR_Controllers_Root" />;
}
