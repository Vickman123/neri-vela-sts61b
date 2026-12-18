/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { OBSERVATION_LEVELS } from '@/systems/interaction/verticalAccess';

const ELEVATOR_BASE_Y = 11.6;
const ELEVATOR_MAX_SPEED = 4.5;

/**
 * Controla directamente las mallas reales V18_Elev_Cabin_*, V18_Elev_Door_*
 * y V19_Atlantis_Boarding_Door dentro del GLB v19 ejecutando la máquina de estados
 * de 9 etapas del elevador y la compuerta animada del White Room.
 */
export function V18ElevatorController() {
  const { scene } = useThree();
  const assetStatus = useAppStore((s) => s.assetStatus);
  const cabinPartsRef = useRef<THREE.Object3D[]>([]);
  const doorNorthRef = useRef<THREE.Object3D | null>(null);
  const doorSouthRef = useRef<THREE.Object3D | null>(null);
  const boardingDoorRef = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    if (assetStatus !== 'loaded') return;

    const parts: THREE.Object3D[] = [];
    let dNorth: THREE.Object3D | null = null;
    let dSouth: THREE.Object3D | null = null;
    let bDoor: THREE.Object3D | null = null;

    scene.traverse((obj) => {
      if (obj.name.startsWith('V18_Elev_Cabin_')) {
        parts.push(obj);
      } else if (obj.name === 'V18_Elev_Door_N') {
        dNorth = obj;
        parts.push(obj);
      } else if (obj.name === 'V18_Elev_Door_S') {
        dSouth = obj;
        parts.push(obj);
      } else if (obj.name === 'V19_Atlantis_Boarding_Door') {
        bDoor = obj;
      }
    });

    cabinPartsRef.current = parts;
    doorNorthRef.current = dNorth;
    doorSouthRef.current = dSouth;
    boardingDoorRef.current = bDoor;
  }, [assetStatus, scene]);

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
      const slide = doorFactor * 0.95;
      // En Three.js, las dos hojas se separan a lo largo del eje Z (+Z/-Z)
      doorNorthRef.current.position.z = slide;
      doorSouthRef.current.position.z = -slide;
    }

    // Animación de puerta corrediza de acceso al Atlantis (0 = cerrada, 1 = abierta)
    const targetBoarding = state.boardingDoorOpen ? 1 : 0;
    let boardingFactor = THREE.MathUtils.damp(state.boardingDoorFactor, targetBoarding, 6, dt);
    if (Math.abs(boardingFactor - targetBoarding) < 0.01) {
      boardingFactor = targetBoarding;
    }
    if (boardingDoorRef.current) {
      boardingDoorRef.current.position.z = boardingFactor * 1.65;
    }
    if (boardingFactor !== state.boardingDoorFactor) {
      state.setBoardingState({ boardingDoorFactor: boardingFactor });
    }

    let nextY = state.elevatorY;
    let nextFloor = state.elevatorFloor;
    let nextMoving = state.elevatorMoving;
    let nextDoorsOpen = state.elevatorDoorsOpen;
    let nextPhase = state.elevatorPhase;

    if (state.elevatorPhase === 'DESTINATION_SELECTED') {
      nextDoorsOpen = false;
      nextMoving = true;
      nextPhase = doorFactor > 0.02 ? 'DOORS_CLOSING' : 'MOVING';
    } else if (state.elevatorPhase === 'DOORS_CLOSING' && doorFactor <= 0.02) {
      nextPhase = 'MOVING';
    } else if (state.elevatorPhase === 'MOVING') {
      const targetY = OBSERVATION_LEVELS[state.elevatorTargetFloor].floorY;
      const diff = targetY - state.elevatorY;
      const dist = Math.abs(diff);
      // Aceleración/desaceleración suave hasta 4.5 m/s
      const speed = Math.min(ELEVATOR_MAX_SPEED, Math.max(1.2, dist * 1.4));
      const step = speed * dt;

      if (dist <= step) {
        nextY = targetY;
        nextFloor = state.elevatorTargetFloor;
        nextPhase = 'ARRIVING';
      } else {
        nextY = state.elevatorY + Math.sign(diff) * step;
      }
    } else if (state.elevatorPhase === 'ARRIVING') {
      nextDoorsOpen = true;
      nextMoving = false;
      nextPhase = 'DOORS_OPENING';
      if (state.elevatorRiding) {
        useAppStore.setState({ observationLevel: nextFloor });
      }
    } else if (state.elevatorPhase === 'DOORS_OPENING' && doorFactor >= 0.98) {
      nextPhase = 'READY_TO_EXIT';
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
  });

  return null;
}
