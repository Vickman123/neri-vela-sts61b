/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { FSS_BRIDGE, FSS_ELEVATOR_CABIN } from '@/systems/interaction/collisionSystem';
import { OBSERVATION_LEVELS } from '@/systems/interaction/verticalAccess';
import { getProceduralPBRSet } from '@/systems/assets/pbrTextureGenerator';

const ELEVATOR_SPEED_MPS = 5.2;

/**
 * Pasarela metálica industrial MLP-2 <-> Torre FSS, plataforma de observación Nivel C
 * y elevador industrial funcional dentro del hueco FSS_Elevator_And_Decks.
 */
export function FSSIndustrialElevator() {
  const cabinRef = useRef<THREE.Group>(null);
  const doorNorthRef = useRef<THREE.Mesh>(null);
  const doorSouthRef = useRef<THREE.Mesh>(null);
  const doorOpenFactorRef = useRef(1);

  const pbr = useMemo(() => getProceduralPBRSet('steel', 256), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const state = useAppStore.getState();

    // Animación progresiva de puertas corredizas
    const targetDoor = state.elevatorDoorsOpen ? 1 : 0;
    doorOpenFactorRef.current = THREE.MathUtils.damp(
      doorOpenFactorRef.current,
      targetDoor,
      8,
      dt
    );

    if (doorNorthRef.current && doorSouthRef.current) {
      const slide = doorOpenFactorRef.current * 0.85;
      doorNorthRef.current.position.z = -0.82 - slide;
      doorSouthRef.current.position.z = 0.82 + slide;
    }

    // Desplazamiento vertical progresivo del elevador (sin teletransporte instantáneo)
    if (state.elevatorMoving) {
      if (doorOpenFactorRef.current > 0.08) return;

      const targetY = OBSERVATION_LEVELS[state.elevatorTargetFloor].floorY;
      const diff = targetY - state.elevatorY;
      const step = ELEVATOR_SPEED_MPS * dt;

      if (Math.abs(diff) <= step) {
        state.setElevatorState({
          elevatorY: targetY,
          elevatorFloor: state.elevatorTargetFloor,
          elevatorMoving: false,
          elevatorDoorsOpen: true,
        });
        if (state.elevatorRiding) {
          useAppStore.setState({ observationLevel: state.elevatorTargetFloor });
        }
      } else {
        state.setElevatorState({
          elevatorY: state.elevatorY + Math.sign(diff) * step,
        });
      }
    }

    if (cabinRef.current) {
      cabinRef.current.position.y = useAppStore.getState().elevatorY;
    }
  });

  const bridgeX = (FSS_BRIDGE.minX + FSS_BRIDGE.maxX) * 0.5;
  const bridgeZ = (FSS_BRIDGE.minZ + FSS_BRIDGE.maxZ) * 0.5;
  const bridgeLen = FSS_BRIDGE.maxX - FSS_BRIDGE.minX;

  return (
    <group name="FSS_Industrial_Access_And_Elevator">
      {/* Pasarela metálica MLP-2 <-> Elevador FSS (Y = 11.6 m) */}
      <mesh position={[bridgeX, OBSERVATION_LEVELS.B.floorY - 0.12, bridgeZ]} castShadow receiveShadow>
        <boxGeometry args={[bridgeLen, 0.24, 3.8]} />
        <meshStandardMaterial color="#58606b" metalness={0.8} roughness={0.48} map={pbr.map} />
      </mesh>
      <mesh position={[bridgeX, OBSERVATION_LEVELS.B.floorY + 0.95, FSS_BRIDGE.minZ + 0.1]}>
        <boxGeometry args={[bridgeLen, 0.07, 0.07]} />
        <meshStandardMaterial color="#9aa3af" metalness={0.82} roughness={0.38} />
      </mesh>
      <mesh position={[bridgeX, OBSERVATION_LEVELS.B.floorY + 0.95, FSS_BRIDGE.maxZ - 0.1]}>
        <boxGeometry args={[bridgeLen, 0.07, 0.07]} />
        <meshStandardMaterial color="#9aa3af" metalness={0.82} roughness={0.38} />
      </mesh>

      {/* Plataforma Nivel C en Torre FSS (Y = 42.0 m) */}
      <mesh position={[-17.6, OBSERVATION_LEVELS.C.floorY - 0.14, -3.0]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 0.28, 15.2]} />
        <meshStandardMaterial color="#58606b" metalness={0.8} roughness={0.48} map={pbr.map} />
      </mesh>
      <mesh position={[-13.1, OBSERVATION_LEVELS.C.floorY + 0.95, -3.0]}>
        <boxGeometry args={[0.07, 0.07, 15.0]} />
        <meshStandardMaterial color="#9aa3af" metalness={0.82} roughness={0.38} />
      </mesh>

      {/* Cabina del Elevador Industrial */}
      <group
        ref={cabinRef}
        name="FSS_Industrial_Elevator_Cabin"
        position={[FSS_ELEVATOR_CABIN.centerX, OBSERVATION_LEVELS.B.floorY, FSS_ELEVATOR_CABIN.centerZ]}
      >
        {/* Suelo de rejilla */}
        <mesh position={[0, -0.1, 0]} receiveShadow castShadow>
          <boxGeometry args={[3.2, 0.2, 3.6]} />
          <meshStandardMaterial color="#4b535e" metalness={0.82} roughness={0.5} map={pbr.map} />
        </mesh>
        {/* Techo de cabina */}
        <mesh position={[0, 3.1, 0]} castShadow>
          <boxGeometry args={[3.2, 0.16, 3.6]} />
          <meshStandardMaterial color="#4b535e" metalness={0.82} roughness={0.5} map={pbr.map} />
        </mesh>
        {/* Paredes laterales y trasera */}
        <mesh position={[-1.54, 1.5, 0]}>
          <boxGeometry args={[0.12, 3.0, 3.6]} />
          <meshStandardMaterial color="#606975" metalness={0.78} roughness={0.48} map={pbr.map} />
        </mesh>
        <mesh position={[0, 1.5, -1.74]}>
          <boxGeometry args={[3.2, 3.0, 0.12]} />
          <meshStandardMaterial color="#606975" metalness={0.78} roughness={0.48} map={pbr.map} />
        </mesh>
        <mesh position={[0, 1.5, 1.74]}>
          <boxGeometry args={[3.2, 3.0, 0.12]} />
          <meshStandardMaterial color="#606975" metalness={0.78} roughness={0.48} map={pbr.map} />
        </mesh>

        {/* Puertas corredizas en cara este (hacia pasarela/plataforma) */}
        <mesh ref={doorNorthRef} position={[1.54, 1.45, -0.82]}>
          <boxGeometry args={[0.08, 2.9, 1.6]} />
          <meshStandardMaterial color="#8792a0" metalness={0.84} roughness={0.4} map={pbr.map} />
        </mesh>
        <mesh ref={doorSouthRef} position={[1.54, 1.45, 0.82]}>
          <boxGeometry args={[0.08, 2.9, 1.6]} />
          <meshStandardMaterial color="#8792a0" metalness={0.84} roughness={0.4} map={pbr.map} />
        </mesh>
      </group>
    </group>
  );
}
