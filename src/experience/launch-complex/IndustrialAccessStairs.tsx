/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  EXPLORATION_LIMITS,
  FSS_BRIDGE_CORRIDOR,
  FSS_STAIR_CORRIDOR,
  MLP_RAMP_CORRIDOR,
} from '@/systems/interaction/collisionSystem';
import { OBSERVATION_LEVELS } from '@/systems/interaction/verticalAccess';
import { getProceduralPBRSet } from '@/systems/assets/pbrTextureGenerator';

/**
 * Complementa las escaleras industriales transitables entre:
 * - Nivel A (Terreno 0.8 m) -> Nivel B (MLP-2 11.6 m)
 * - Pasarela MLP-2 -> Base FSS (11.6 m)
 * - Acceso vertical FSS -> Nivel C (Torre FSS 42.0 m)
 * Utiliza InstancedMesh para minimizar draw calls en Quest 3S.
 */
export function IndustrialAccessStairs() {
  const treadsRef = useRef<THREE.InstancedMesh>(null);
  const pbr = useMemo(() => getProceduralPBRSet('steel', 256), []);

  const mlpSteps = 22;
  const fssSteps = 44;
  const totalSteps = mlpSteps + fssSteps;

  useEffect(() => {
    const mesh = treadsRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    let idx = 0;

    // Tramo 1: Terreno (0.8 m) -> MLP-2 (11.6 m)
    const mlpX = (MLP_RAMP_CORRIDOR.minX + MLP_RAMP_CORRIDOR.maxX) * 0.5;
    for (let i = 0; i < mlpSteps; i++) {
      const t = (i + 0.5) / mlpSteps;
      const z = THREE.MathUtils.lerp(MLP_RAMP_CORRIDOR.bottomZ, MLP_RAMP_CORRIDOR.topZ, t);
      const y = THREE.MathUtils.lerp(EXPLORATION_LIMITS.apronHeight, OBSERVATION_LEVELS.B.floorY, t);
      dummy.position.set(mlpX, y, z);
      dummy.scale.set(5.2, 0.16, 0.62);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    // Tramo 2: MLP-2 (11.6 m) -> Torre FSS Nivel C (42.0 m)
    const fssX = (FSS_STAIR_CORRIDOR.minX + FSS_STAIR_CORRIDOR.maxX) * 0.5;
    for (let i = 0; i < fssSteps; i++) {
      const t = (i + 0.5) / fssSteps;
      const z = THREE.MathUtils.lerp(FSS_STAIR_CORRIDOR.bottomZ, FSS_STAIR_CORRIDOR.topZ, t);
      const y = THREE.MathUtils.lerp(OBSERVATION_LEVELS.B.floorY, OBSERVATION_LEVELS.C.floorY, t);
      dummy.position.set(fssX, y, z);
      dummy.scale.set(4.6, 0.16, 0.48);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  const bridgeX = (FSS_BRIDGE_CORRIDOR.minX + FSS_BRIDGE_CORRIDOR.maxX) * 0.5;
  const bridgeZ = (FSS_BRIDGE_CORRIDOR.minZ + FSS_BRIDGE_CORRIDOR.maxZ) * 0.5;
  const mlpX = (MLP_RAMP_CORRIDOR.minX + MLP_RAMP_CORRIDOR.maxX) * 0.5;

  return (
    <group name="Industrial_Access_Stairs">
      <instancedMesh
        ref={treadsRef}
        args={[undefined, undefined, totalSteps]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#6c7480"
          metalness={0.75}
          roughness={0.52}
          map={pbr.map}
          roughnessMap={pbr.roughnessMap}
        />
      </instancedMesh>

      {/* Descanso superior MLP-2 */}
      <mesh
        position={[mlpX, OBSERVATION_LEVELS.B.floorY - 0.1, MLP_RAMP_CORRIDOR.topZ - 0.5]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[5.6, 0.2, 2.0]} />
        <meshStandardMaterial color="#5f6773" metalness={0.78} roughness={0.48} map={pbr.map} />
      </mesh>

      {/* Pasarela de conexión MLP-2 -> Base escalera FSS */}
      <mesh
        position={[bridgeX, OBSERVATION_LEVELS.B.floorY - 0.1, bridgeZ]}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[7.2, 0.22, 5.2]} />
        <meshStandardMaterial color="#5f6773" metalness={0.78} roughness={0.48} map={pbr.map} />
      </mesh>

      {/* Barandales pasarela MLP-2 -> FSS */}
      <mesh position={[bridgeX, OBSERVATION_LEVELS.B.floorY + 0.95, FSS_BRIDGE_CORRIDOR.minZ + 0.2]}>
        <boxGeometry args={[7.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#9aa3af" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh position={[bridgeX, OBSERVATION_LEVELS.B.floorY + 0.95, FSS_BRIDGE_CORRIDOR.maxZ - 0.2]}>
        <boxGeometry args={[7.2, 0.08, 0.08]} />
        <meshStandardMaterial color="#9aa3af" metalness={0.8} roughness={0.4} />
      </mesh>

      {/* Plataforma Nivel C Torre FSS */}
      <mesh position={[-17.0, OBSERVATION_LEVELS.C.floorY - 0.12, -2.0]} receiveShadow castShadow>
        <boxGeometry args={[10.5, 0.24, 18.0]} />
        <meshStandardMaterial color="#5f6773" metalness={0.78} roughness={0.48} map={pbr.map} />
      </mesh>
    </group>
  );
}
