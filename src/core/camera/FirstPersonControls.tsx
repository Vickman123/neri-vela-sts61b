/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { CAMERA_CONFIG } from '@/core/engine/rendererConfig';
import {
  ATLANTIS_EXTERIOR_RETURN,
  ATLANTIS_INTERIOR_SPAWN,
  EXPLORATION_LIMITS,
  getContextualPrompt,
  getGroundHeightAt,
  getInteriorGroundHeight,
  getInteriorPrompt,
  isAtInterdeckLadder,
  isExitingInteriorThreshold,
  isInAtlantisVestibule,
  isInElevatorCabin,
  isNearAtlantisBoardingDoor,
  isNearElevatorDoor,
  isNearInteriorExitHatch,
  isPastAtlantisThreshold,
  resolveInteriorMovement,
  resolvePlayerMovement,
} from '@/systems/interaction/collisionSystem';
import { OBSERVATION_LEVELS } from '@/systems/interaction/verticalAccess';

const PITCH_MIN = THREE.MathUtils.degToRad(-80);
const PITCH_MAX = THREE.MathUtils.degToRad(84);
const MOUSE_SENSITIVITY = 0.0021;

/**
 * Controlador de exploración en primera persona para escritorio:
 * - WASD / Flechas con aceleración y desaceleración suaves
 * - Mouse con PointerLock (clic para controlar, ESC para liberar) + respaldo por arrastre
 * - Colisiones AABB contra estructuras principales y límites del complejo LC-39A
 */
export function FirstPersonControls() {
  const { camera, gl } = useThree();
  const setPointerLocked = useAppStore((s) => s.setPointerLocked);
  const observationLevel = useAppStore((s) => s.observationLevel);
  const levelTeleportSeq = useAppStore((s) => s.levelTeleportSeq);
  const enterAtlantisSeq = useAppStore((s) => s.enterAtlantisSeq);
  const exitAtlantisSeq = useAppStore((s) => s.exitAtlantisSeq);

  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
  });

  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const velocityRef = useRef(new THREE.Vector2(0, 0));
  const forwardVecRef = useRef(new THREE.Vector3());
  const rightVecRef = useRef(new THREE.Vector3());
  const isDraggingRef = useRef(false);

  // Orientación inicial mirando hacia el conjunto Atlantis + ET + SRB desde escala humana
  useEffect(() => {
    camera.position.set(...CAMERA_CONFIG.desktopInitialPosition);
    camera.lookAt(...CAMERA_CONFIG.desktopInitialTarget);
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
  }, [camera]);

  // Traslado a uno de los 3 niveles de observación (A: Terreno, B: MLP-2, C: Torre FSS)
  useEffect(() => {
    if (levelTeleportSeq === 0) return;
    const def = OBSERVATION_LEVELS[observationLevel];
    camera.position.set(def.position[0], def.floorY + EXPLORATION_LIMITS.eyeHeight, def.position[2]);
    camera.lookAt(...def.lookAt);
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
    velocityRef.current.set(0, 0);
  }, [levelTeleportSeq, observationLevel, camera]);

  // Ingreso al interior del Atlantis (ATLANTIS_INTERIOR_SPAWN)
  useEffect(() => {
    if (enterAtlantisSeq === 0) return;
    camera.position.set(
      ATLANTIS_INTERIOR_SPAWN[0],
      ATLANTIS_INTERIOR_SPAWN[1] + EXPLORATION_LIMITS.eyeHeight,
      ATLANTIS_INTERIOR_SPAWN[2]
    );
    camera.lookAt(0.5, ATLANTIS_INTERIOR_SPAWN[1] + 1.4, ATLANTIS_INTERIOR_SPAWN[2]);
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
    velocityRef.current.set(0, 0);
  }, [enterAtlantisSeq, camera]);

  // Regreso al exterior (White Room) sin perder el estado de la experiencia
  useEffect(() => {
    if (exitAtlantisSeq === 0) return;
    camera.position.set(
      ATLANTIS_EXTERIOR_RETURN[0],
      ATLANTIS_EXTERIOR_RETURN[1] + EXPLORATION_LIMITS.eyeHeight,
      ATLANTIS_EXTERIOR_RETURN[2]
    );
    camera.lookAt(-6.0, ATLANTIS_EXTERIOR_RETURN[1] + 1.5, 3.3);
    eulerRef.current.setFromQuaternion(camera.quaternion, 'YXZ');
    velocityRef.current.set(0, 0);
  }, [exitAtlantisSeq, camera]);

  useEffect(() => {
    const dom = gl.domElement;

    const clearKeys = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.sprint = false;
      isDraggingRef.current = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(target.tagName)) {
        return;
      }
      if (e.code === 'Escape') {
        clearKeys();
        if (document.pointerLockElement === dom) {
          document.exitPointerLock?.();
        }
        return;
      }
      if (useAppStore.getState().interactionMode === 'PAUSED') return;

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.sprint = true;
          break;
        case 'KeyE': {
          const st = useAppStore.getState();
          if (st.insideAtlantisInterior) {
            if (isNearInteriorExitHatch(camera.position.x, camera.position.z, st.interiorDeck)) {
              st.exitAtlantisInterior();
            }
            break;
          }
          if (st.oaaDeployFactor >= 0.96 && isNearAtlantisBoardingDoor(camera.position.x, camera.position.z, st.observationLevel)) {
            st.setBoardingDoorOpen(!st.boardingDoorOpen);
            break;
          }
          if (isNearElevatorDoor(camera.position.x, camera.position.z) && !st.elevatorMoving) {
            if (!isInElevatorCabin(camera.position.x, camera.position.z)) {
              if (st.elevatorFloor !== st.observationLevel) {
                st.callElevatorTo(st.observationLevel);
              } else if (st.elevatorPhase === 'CLOSED' || st.elevatorPhase === 'EXIT') {
                st.openElevatorDoors();
              }
            }
          }
          break;
        }
        case 'KeyF': {
          const st = useAppStore.getState();
          if (st.insideAtlantisInterior && isAtInterdeckLadder(camera.position.x, camera.position.z)) {
            st.setInteriorDeck(st.interiorDeck === 'MIDDECK' ? 'FLIGHT_DECK' : 'MIDDECK');
          }
          break;
        }
        case 'KeyR': {
          const st = useAppStore.getState();
          if (st.observationLevel === 'C' && !st.elevatorRiding && !st.inAtlantisVestibule) {
            st.setOaaDeployed(!st.oaaDeployed);
          }
          break;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          keysRef.current.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          keysRef.current.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          keysRef.current.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          keysRef.current.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          keysRef.current.sprint = false;
          break;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const isLocked = document.pointerLockElement === dom;
      if (!isLocked && !isDraggingRef.current) return;

      eulerRef.current.y -= e.movementX * MOUSE_SENSITIVITY;
      eulerRef.current.x = Math.max(
        PITCH_MIN,
        Math.min(PITCH_MAX, eulerRef.current.x - e.movementY * MOUSE_SENSITIVITY)
      );
      camera.quaternion.setFromEuler(eulerRef.current);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 || e.target !== dom) return;
      isDraggingRef.current = true;
      if (document.pointerLockElement !== dom && typeof dom.requestPointerLock === 'function') {
        try {
          const maybePromise = dom.requestPointerLock() as unknown as Promise<void> | undefined;
          if (maybePromise && typeof maybePromise.catch === 'function') {
            maybePromise.catch(() => {
              // Fallback silencioso a arrastre si el entorno bloquea PointerLock
            });
          }
        } catch {
          // Fallback silencioso a arrastre
        }
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onPointerLockChange = () => {
      setPointerLocked(document.pointerLockElement === dom);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('blur', clearKeys);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointerlockchange', onPointerLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('blur', clearKeys);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      if (document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
      setPointerLocked(false);
    };
  }, [camera, gl, setPointerLocked]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const { forward, backward, left, right, sprint } = keysRef.current;

    const moveZ = (forward ? 1 : 0) - (backward ? 1 : 0);
    const moveX = (right ? 1 : 0) - (left ? 1 : 0);

    const state = useAppStore.getState();
    const speed = state.moveSpeed * (sprint ? 1.65 : 1);

    // Dirección horizontal en plano XZ según orientación de cámara
    camera.getWorldDirection(forwardVecRef.current);
    forwardVecRef.current.y = 0;
    if (forwardVecRef.current.lengthSq() > 1e-6) {
      forwardVecRef.current.normalize();
    } else {
      forwardVecRef.current.set(0, 0, -1);
    }
    rightVecRef.current.set(-forwardVecRef.current.z, 0, forwardVecRef.current.x);

    let targetVx = forwardVecRef.current.x * moveZ + rightVecRef.current.x * moveX;
    let targetVz = forwardVecRef.current.z * moveZ + rightVecRef.current.z * moveX;
    const len = Math.hypot(targetVx, targetVz);
    if (len > 1e-4) {
      targetVx = (targetVx / len) * speed;
      targetVz = (targetVz / len) * speed;
    }

    // Aceleración y desaceleración suaves
    const damping = len > 1e-4 ? 10 : 12;
    velocityRef.current.x = THREE.MathUtils.damp(velocityRef.current.x, targetVx, damping, dt);
    velocityRef.current.y = THREE.MathUtils.damp(velocityRef.current.y, targetVz, damping, dt);

    if (Math.abs(velocityRef.current.x) > 1e-3 || Math.abs(velocityRef.current.y) > 1e-3) {
      const nextX = camera.position.x + velocityRef.current.x * dt;
      const nextZ = camera.position.z + velocityRef.current.y * dt;
      if (state.insideAtlantisInterior) {
        const resolved = resolveInteriorMovement(
          camera.position.x,
          camera.position.z,
          nextX,
          nextZ,
          state.interiorDeck
        );
        camera.position.x = resolved.x;
        camera.position.z = resolved.z;
      } else {
        const resolved = resolvePlayerMovement(
          camera.position.x,
          camera.position.z,
          nextX,
          nextZ,
          state.colliders,
          state.observationLevel,
          state.elevatorFloor,
          state.elevatorDoorsOpen,
          state.elevatorMoving,
          state.boardingDoorOpen,
          state.elevatorDoorFactor,
          state.oaaDeployFactor
        );
        camera.position.x = resolved.x;
        camera.position.z = resolved.z;
        if (resolved.nextLevel && resolved.nextLevel !== state.observationLevel) {
          useAppStore.setState({ observationLevel: resolved.nextLevel });
        }
        if (resolved.ridingElevator !== undefined && resolved.ridingElevator !== state.elevatorRiding) {
          state.setElevatorState({ elevatorRiding: resolved.ridingElevator });
        }
      }
    }

    // Altura continua del suelo, cabina del elevador o cubiertas del Atlantis
    const liveState = useAppStore.getState();
    const targetEyeY = liveState.insideAtlantisInterior
      ? getInteriorGroundHeight(liveState.interiorDeck) + EXPLORATION_LIMITS.eyeHeight
      : getGroundHeightAt(
          camera.position.x,
          camera.position.z,
          liveState.observationLevel,
          liveState.elevatorY,
          liveState.elevatorRiding
        ) + EXPLORATION_LIMITS.eyeHeight;

    if (liveState.elevatorMoving && liveState.elevatorRiding) {
      camera.position.y = targetEyeY;
    } else {
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetEyeY, 12, dt);
    }

    if (liveState.insideAtlantisInterior) {
      // Salida física al cruzar el umbral hacia el White Room con la escotilla abierta
      if (
        liveState.hatchState === 'OPEN' &&
        isExitingInteriorThreshold(camera.position.x, camera.position.z, liveState.interiorDeck)
      ) {
        useAppStore.setState({ insideAtlantisInterior: false, interiorDeck: 'MIDDECK' });
        camera.position.x = -2.45;
        return;
      }
      const intPrompt = getInteriorPrompt(camera.position.x, camera.position.z, liveState.interiorDeck);
      if (intPrompt !== liveState.stairPrompt) {
        liveState.setStairPrompt(intPrompt);
      }
      return;
    }

    // Entrada física continua al cruzar el umbral de la escotilla abierta (sin teletransporte)
    if (
      liveState.hatchState === 'OPEN' &&
      isPastAtlantisThreshold(camera.position.x, camera.position.z, liveState.observationLevel)
    ) {
      useAppStore.setState({ insideAtlantisInterior: true, interiorDeck: 'MIDDECK' });
      camera.position.x = Math.max(-1.75, camera.position.x);
      return;
    }

    // Gestión de estados OCCUPIED / EXIT / CLOSING fuera de movimiento
    if (!liveState.elevatorMoving) {
      const inCabin = isInElevatorCabin(camera.position.x, camera.position.z);
      const near = isNearElevatorDoor(camera.position.x, camera.position.z);
      if (inCabin) {
        if (!liveState.elevatorRiding || liveState.elevatorPhase === 'OPEN') {
          liveState.setElevatorState({ elevatorRiding: true, elevatorPhase: 'OCCUPIED' });
        }
      } else {
        if (liveState.elevatorRiding || liveState.elevatorPhase === 'OCCUPIED') {
          liveState.setElevatorState({ elevatorRiding: false, elevatorPhase: 'EXIT' });
        } else if (!near && (liveState.elevatorPhase === 'OPEN' || liveState.elevatorPhase === 'EXIT')) {
          liveState.setElevatorState({ elevatorDoorsOpen: false, elevatorPhase: 'CLOSING' });
        }
      }
    }

    // Detección de llegada al vestíbulo de abordaje del Atlantis (White Room)
    const inVestibule = isInAtlantisVestibule(
      camera.position.x,
      camera.position.z,
      liveState.observationLevel
    );
    if (inVestibule !== liveState.inAtlantisVestibule) {
      liveState.setBoardingState({ inAtlantisVestibule: inVestibule });
    }

    // Indicador contextual discreto
    const prompt = getContextualPrompt(
      camera.position.x,
      camera.position.z,
      liveState.observationLevel,
      liveState.elevatorMoving,
      liveState.boardingDoorOpen,
      liveState.elevatorPhase,
      liveState.elevatorFloor,
      liveState.elevatorRiding
    );
    if (prompt !== liveState.stairPrompt) {
      liveState.setStairPrompt(prompt);
    }
  });

  return null;
}
