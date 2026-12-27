/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { OBSERVATION_LEVELS } from '@/systems/interaction/verticalAccess';

const ELEVATOR_BASE_Y = 11.6;
const ELEVATOR_MAX_SPEED = 4.5;

function makeButtonTexture(label: string, active: boolean, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = active ? '#0f172a' : '#1e293b';
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = active ? accent : '#475569';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 244, 116);
    ctx.fillStyle = active ? '#f8fafc' : '#64748b';
    ctx.font = 'bold 42px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 66);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Controla directamente las mallas reales V18_Elev_Cabin_*, V18_Elev_Door_*
 * y V19_Atlantis_Boarding_Door dentro del GLB v19 ejecutando la máquina de estados
 * de 8 etapas (CLOSED -> OPENING -> OPEN -> OCCUPIED -> CLOSING -> MOVING -> ARRIVED -> EXIT)
 * y conectando los controles ↑ SUBIR / ↓ BAJAR sobre el panel físico V18_Elev_Cabin_Panel.
 */
export function V18ElevatorController() {
  const { scene, camera, gl } = useThree();
  const assetStatus = useAppStore((s) => s.assetStatus);
  const elevatorFloor = useAppStore((s) => s.elevatorFloor);
  const elevatorMoving = useAppStore((s) => s.elevatorMoving);
  const elevatorY = useAppStore((s) => s.elevatorY);

  const cabinPartsRef = useRef<THREE.Object3D[]>([]);
  const doorNorthRef = useRef<THREE.Object3D | null>(null);
  const doorSouthRef = useRef<THREE.Object3D | null>(null);
  const hatchPivotRef = useRef<THREE.Object3D | null>(null);
  const hatchInitRotYRef = useRef(0);
  const oaaPivotRef = useRef<THREE.Object3D | null>(null);
  const oaaInitRotYRef = useRef(0);
  const upBtnRef = useRef<THREE.Mesh | null>(null);
  const downBtnRef = useRef<THREE.Mesh | null>(null);
  const panelGroupRef = useRef<THREE.Group | null>(null);
  const raycasterRef = useRef(new THREE.Raycaster());

  const canGoUp = !elevatorMoving && elevatorFloor !== 'C';
  const canGoDown = !elevatorMoving && elevatorFloor !== 'A';

  const upTexture = useMemo(() => makeButtonTexture('↑ SUBIR', canGoUp, '#38bdf8'), [canGoUp]);
  const downTexture = useMemo(() => makeButtonTexture('↓ BAJAR', canGoDown, '#fbbf24'), [canGoDown]);

  useEffect(() => {
    return () => {
      upTexture.dispose();
      downTexture.dispose();
    };
  }, [upTexture, downTexture]);

  useEffect(() => {
    if (assetStatus !== 'loaded') return;

    const parts: THREE.Object3D[] = [];
    let dNorth: THREE.Object3D | null = null;
    let dSouth: THREE.Object3D | null = null;

    scene.traverse((obj) => {
      if (obj.name.startsWith('V18_Elev_Cabin_')) {
        parts.push(obj);
      } else if (obj.name === 'V18_Elev_Door_N') {
        dNorth = obj;
        parts.push(obj);
      } else if (obj.name === 'V18_Elev_Door_S') {
        dSouth = obj;
        parts.push(obj);
      } else if (obj.name === 'STS61B_Hatch_Hinge_Pivot') {
        hatchPivotRef.current = obj;
        hatchInitRotYRef.current = obj.rotation.y;
      } else if (obj.name === 'STS61B_Access_Pivot') {
        oaaPivotRef.current = obj;
        oaaInitRotYRef.current = obj.rotation.y;
      }
    });

    cabinPartsRef.current = parts;
    doorNorthRef.current = dNorth;
    doorSouthRef.current = dSouth;

    // Sincronizar posición inicial de cabina y puertas con el store
    const st = useAppStore.getState();
    const offsetY = st.elevatorY - ELEVATOR_BASE_Y;
    for (let i = 0; i < parts.length; i++) {
      parts[i].position.y = offsetY;
    }
    const slide = st.elevatorDoorFactor * 1.25;
    if (dNorth) (dNorth as THREE.Object3D).position.z = -slide;
    if (dSouth) (dSouth as THREE.Object3D).position.z = slide;
  }, [assetStatus, scene]);

  // Raycast de clic sobre los botones físicos ↑ SUBIR / ↓ BAJAR de V18_Elev_Cabin_Panel
  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const st = useAppStore.getState();
      if (!st.elevatorRiding || st.elevatorMoving) return;
      const targets: THREE.Object3D[] = panelGroupRef.current
        ? panelGroupRef.current.children
        : [];
      if (targets.length === 0) return;

      const ndc = new THREE.Vector2(0, 0);
      if (document.pointerLockElement !== dom) {
        const rect = dom.getBoundingClientRect();
        ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      }

      raycasterRef.current.setFromCamera(ndc, camera);
      const hits = raycasterRef.current.intersectObjects(targets, false);
      if (hits.length > 0) {
        const hitName = hits[0].object.name;
        if (hitName === 'V18_Panel_Btn_Up') {
          st.commandElevatorDirection('up');
        } else if (hitName === 'V18_Panel_Btn_Down') {
          st.commandElevatorDirection('down');
        }
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    return () => dom.removeEventListener('pointerdown', onPointerDown);
  }, [camera, gl]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const state = useAppStore.getState();

    // Animación progresiva de puertas corredizas (0 = cerradas, 1 = abiertas)
    const targetDoor = state.elevatorDoorsOpen ? 1 : 0;
    let doorFactor = THREE.MathUtils.damp(state.elevatorDoorFactor, targetDoor, 7, dt);
    if (Math.abs(doorFactor - targetDoor) < 0.01) {
      doorFactor = targetDoor;
    }

    if (doorNorthRef.current && doorSouthRef.current) {
      const slide = doorFactor * 1.25;
      // V18_Elev_Door_N (Z 2.10..3.50) abre hacia -Z; V18_Elev_Door_S (Z 3.50..4.90) abre hacia +Z
      doorNorthRef.current.position.z = -slide;
      doorSouthRef.current.position.z = slide;
    }

    // Animación articulada de escotilla del Atlantis (bisagra Norte: 0° cerrada -> -105° abierta)
    const targetBoarding = state.boardingDoorOpen ? 1 : 0;
    let boardingFactor = THREE.MathUtils.damp(state.boardingDoorFactor, targetBoarding, 5.5, dt);
    if (Math.abs(boardingFactor - targetBoarding) < 0.01) {
      boardingFactor = targetBoarding;
    }
    if (hatchPivotRef.current) {
      hatchPivotRef.current.rotation.y =
        hatchInitRotYRef.current + boardingFactor * THREE.MathUtils.degToRad(-105);
    }
    const nextHatchState = state.boardingDoorOpen
      ? boardingFactor >= 0.98
        ? 'OPEN'
        : 'OPENING'
      : boardingFactor <= 0.02
        ? 'CLOSED'
        : 'CLOSING';
    if (boardingFactor !== state.boardingDoorFactor || nextHatchState !== state.hatchState) {
      state.setBoardingState({
        boardingDoorFactor: boardingFactor,
        hatchState: nextHatchState,
      });
    }

    // Sistema retráctil del OAA + White Room (ESTADO 1 RECOGIDO: -68° / ESTADO 2 DESPLEGADO: 0°)
    const targetOaa = state.oaaDeployed ? 1 : 0;
    let oaaFactor = THREE.MathUtils.damp(state.oaaDeployFactor, targetOaa, 3.2, dt);
    if (Math.abs(oaaFactor - targetOaa) < 0.005) {
      oaaFactor = targetOaa;
    }
    if (oaaPivotRef.current) {
      oaaPivotRef.current.rotation.y = oaaInitRotYRef.current + (1 - oaaFactor) * -1.18;
    }
    if (oaaFactor !== state.oaaDeployFactor) {
      state.setOaaDeployFactor(oaaFactor);
    }

    let nextY = state.elevatorY;
    let nextFloor = state.elevatorFloor;
    let nextMoving = state.elevatorMoving;
    let nextDoorsOpen = state.elevatorDoorsOpen;
    let nextPhase = state.elevatorPhase;

    if (state.elevatorPhase === 'OPENING' && doorFactor >= 0.98) {
      nextPhase = state.elevatorRiding ? 'OCCUPIED' : 'OPEN';
    } else if (state.elevatorPhase === 'CLOSING' && doorFactor <= 0.02) {
      nextPhase = state.elevatorMoving ? 'MOVING' : 'CLOSED';
    } else if (state.elevatorPhase === 'MOVING') {
      const targetY = OBSERVATION_LEVELS[state.elevatorTargetFloor].floorY;
      const diff = targetY - state.elevatorY;
      const dist = Math.abs(diff);
      const speed = Math.min(ELEVATOR_MAX_SPEED, Math.max(1.2, dist * 1.4));
      const step = speed * dt;

      if (dist <= step) {
        nextY = targetY;
        nextFloor = state.elevatorTargetFloor;
        nextPhase = 'ARRIVED';
      } else {
        nextY = state.elevatorY + Math.sign(diff) * step;
      }
    } else if (state.elevatorPhase === 'ARRIVED') {
      nextDoorsOpen = true;
      nextMoving = false;
      nextPhase = 'OPENING';
      if (state.elevatorRiding) {
        useAppStore.setState({ observationLevel: nextFloor });
      }
    }

    if (
      doorFactor !== state.elevatorDoorFactor ||
      nextY !== state.elevatorY ||
      nextFloor !== state.elevatorFloor ||
      nextMoving !== state.elevatorMoving ||
      nextDoorsOpen !== state.elevatorDoorsOpen ||
      nextPhase !== state.elevatorPhase
    ) {
      state.setElevatorState({
        elevatorDoorFactor: doorFactor,
        elevatorY: nextY,
        elevatorFloor: nextFloor,
        elevatorMoving: nextMoving,
        elevatorDoorsOpen: nextDoorsOpen,
        elevatorPhase: nextPhase,
      });
    }

    const offsetY = nextY - ELEVATOR_BASE_Y;
    for (let i = 0; i < cabinPartsRef.current.length; i++) {
      cabinPartsRef.current[i].position.y = offsetY;
    }
    if (panelGroupRef.current) {
      panelGroupRef.current.position.y = nextY + 1.25;
    }
  });

  if (assetStatus !== 'loaded') return null;

  return (
    <>
      <group
        ref={panelGroupRef}
        position={[-21.485, elevatorY + 1.25, 2.3]}
      >
        {/* Cara interior mirando hacia -X (dentro de la cabina) */}
        <mesh ref={upBtnRef} name="V18_Panel_Btn_Up" position={[-0.072, 0.095, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.24, 0.12]} />
          <meshBasicMaterial map={upTexture} toneMapped={false} />
        </mesh>
        <mesh ref={downBtnRef} name="V18_Panel_Btn_Down" position={[-0.072, -0.095, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.24, 0.12]} />
          <meshBasicMaterial map={downTexture} toneMapped={false} />
        </mesh>
        {/* Cara mirando hacia +Z (visible desde el vano de la puerta) */}
        <mesh name="V18_Panel_Btn_Up" position={[0, 0.095, 0.155]}>
          <planeGeometry args={[0.14, 0.12]} />
          <meshBasicMaterial map={upTexture} toneMapped={false} />
        </mesh>
        <mesh name="V18_Panel_Btn_Down" position={[0, -0.095, 0.155]}>
          <planeGeometry args={[0.14, 0.12]} />
          <meshBasicMaterial map={downTexture} toneMapped={false} />
        </mesh>
      </group>
      {/* Iluminación interior del White Room e interior del Atlantis */}
      <pointLight position={[-2.9, 43.9, 4.4]} intensity={4.5} distance={7} decay={2} color="#fff7ed" />
      <pointLight position={[-1.4, 43.7, 5.1]} intensity={4.0} distance={6} decay={2} color="#f8fafc" />
    </>
  );
}
