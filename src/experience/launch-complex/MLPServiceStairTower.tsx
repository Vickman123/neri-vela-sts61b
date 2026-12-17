/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { MLP_STAIR_TOWER } from '@/systems/interaction/collisionSystem';
import { getProceduralPBRSet } from '@/systems/assets/pbrTextureGenerator';

/**
 * Torre de escaleras metálica industrial en 2 tramos (ida y vuelta) anclada al apron
 * de concreto y conectada al borde sur de la plataforma MLP-2 (sin atravesar geometrías).
 */
export function MLPServiceStairTower() {
  const treadsRef = useRef<THREE.InstancedMesh>(null);
  const pbr = useMemo(() => getProceduralPBRSet('steel', 256), []);

  const flight1Steps = 18;
  const flight2Steps = 20;
  const totalSteps = flight1Steps + flight2Steps;

  const f1 = MLP_STAIR_TOWER.flight1;
  const f2 = MLP_STAIR_TOWER.flight2;
  const mid = MLP_STAIR_TOWER.landing;

  useEffect(() => {
    const mesh = treadsRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    let idx = 0;

    const f1X = (f1.minX + f1.maxX) * 0.5;
    for (let i = 0; i < flight1Steps; i++) {
      const t = (i + 0.5) / flight1Steps;
      const z = THREE.MathUtils.lerp(f1.minZ, f1.maxZ, t);
      const y = THREE.MathUtils.lerp(f1.yStart, f1.yEnd, t);
      dummy.position.set(f1X, y - 0.06, z);
      dummy.scale.set(2.7, 0.12, 0.44);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    const f2X = (f2.minX + f2.maxX) * 0.5;
    for (let i = 0; i < flight2Steps; i++) {
      const t = (i + 0.5) / flight2Steps;
      const z = THREE.MathUtils.lerp(f2.maxZ, f2.minZ, t);
      const y = THREE.MathUtils.lerp(f2.yStart, f2.yEnd, t);
      dummy.position.set(f2X, y - 0.06, z);
      dummy.scale.set(2.7, 0.12, 0.46);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx++, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
  }, [f1, f2]);

  // Cálculo de inclinación real para vigas zancas (stringers)
  const f1Len = Math.hypot(f1.maxZ - f1.minZ, f1.yEnd - f1.yStart);
  const f1Angle = Math.atan2(f1.yEnd - f1.yStart, f1.maxZ - f1.minZ);
  const f2Len = Math.hypot(f2.maxZ - f2.minZ, f2.yEnd - f2.yStart);
  const f2Angle = -Math.atan2(f2.yEnd - f2.yStart, f2.maxZ - f2.minZ);

  const midX = (mid.minX + mid.maxX) * 0.5;
  const midZ = (mid.minZ + mid.maxZ) * 0.5;

  return (
    <group name="MLP_Service_Stair_Tower">
      {/* Peldaños de rejilla industrial */}
      <instancedMesh
        ref={treadsRef}
        args={[undefined, undefined, totalSteps]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#6d7682"
          metalness={0.78}
          roughness={0.48}
          map={pbr.map}
          roughnessMap={pbr.roughnessMap}
        />
      </instancedMesh>

      {/* Vigas zancas (stringers) laterales Tramo 1 */}
      {[f1.minX + 0.1, f1.maxX - 0.1].map((x) => (
        <mesh
          key={`s1-${x}`}
          position={[x, (f1.yStart + f1.yEnd) * 0.5 - 0.12, (f1.minZ + f1.maxZ) * 0.5]}
          rotation={[-f1Angle, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.14, 0.28, f1Len]} />
          <meshStandardMaterial color="#4b535e" metalness={0.82} roughness={0.46} map={pbr.map} />
        </mesh>
      ))}

      {/* Barandales tubulares Tramo 1 */}
      {[f1.minX + 0.1, f1.maxX - 0.1].map((x) => (
        <mesh
          key={`hr1-${x}`}
          position={[x, (f1.yStart + f1.yEnd) * 0.5 + 0.92, (f1.minZ + f1.maxZ) * 0.5]}
          rotation={[-f1Angle, 0, 0]}
        >
          <boxGeometry args={[0.06, 0.06, f1Len]} />
          <meshStandardMaterial color="#9aa3af" metalness={0.82} roughness={0.38} />
        </mesh>
      ))}

      {/* Vigas zancas (stringers) laterales Tramo 2 */}
      {[f2.minX + 0.1, f2.maxX - 0.1].map((x) => (
        <mesh
          key={`s2-${x}`}
          position={[x, (f2.yStart + f2.yEnd) * 0.5 - 0.12, (f2.minZ + f2.maxZ) * 0.5]}
          rotation={[-f2Angle, 0, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.14, 0.28, f2Len]} />
          <meshStandardMaterial color="#4b535e" metalness={0.82} roughness={0.46} map={pbr.map} />
        </mesh>
      ))}

      {/* Barandales tubulares Tramo 2 */}
      {[f2.minX + 0.1, f2.maxX - 0.1].map((x) => (
        <mesh
          key={`hr2-${x}`}
          position={[x, (f2.yStart + f2.yEnd) * 0.5 + 0.92, (f2.minZ + f2.maxZ) * 0.5]}
          rotation={[-f2Angle, 0, 0]}
        >
          <boxGeometry args={[0.06, 0.06, f2Len]} />
          <meshStandardMaterial color="#9aa3af" metalness={0.82} roughness={0.38} />
        </mesh>
      ))}

      {/* Descanso intermedio (Y = 6.2 m) con barandal perimetral */}
      <mesh position={[midX, mid.y - 0.14, midZ]} castShadow receiveShadow>
        <boxGeometry args={[mid.maxX - mid.minX, 0.28, mid.maxZ - mid.minZ]} />
        <meshStandardMaterial color="#58606b" metalness={0.8} roughness={0.48} map={pbr.map} />
      </mesh>
      <mesh position={[midX, mid.y + 0.95, mid.maxZ - 0.08]}>
        <boxGeometry args={[mid.maxX - mid.minX, 0.07, 0.07]} />
        <meshStandardMaterial color="#9aa3af" metalness={0.82} roughness={0.38} />
      </mesh>

      {/* 4 Columnas estructurales ancladas al apron de concreto (Y = 0.8 m -> 12.6 m) */}
      {[
        [mid.minX + 0.12, mid.maxZ - 0.12],
        [mid.maxX - 0.12, mid.maxZ - 0.12],
        [f1.minX + 0.12, f1.minZ + 0.2],
        [f2.maxX - 0.12, f2.minZ + 0.6],
      ].map(([cx, cz], i) => (
        <mesh key={`col-${i}`} position={[cx, 6.7, cz]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 11.8, 0.24]} />
          <meshStandardMaterial color="#4b535e" metalness={0.85} roughness={0.45} map={pbr.map} />
        </mesh>
      ))}
    </group>
  );
}
