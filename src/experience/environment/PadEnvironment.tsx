import { useAppStore } from '@/app/store';

/**
 * Entorno base de referencia espacial (cielo, niebla atmosférica y plano de referencia).
 * Oculta el suelo y grilla de referencia cuando el GLB ya aporta Terrain_Mesh para evitar z-fighting.
 */
export function PadEnvironment() {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const hasLoadedTerrain = assetStatus === 'loaded';

  return (
    <group name="Pad_Environment">
      <color attach="background" args={['#142033']} />
      <fog attach="fog" args={['#142033', 320, 1150]} />

      {!hasLoadedTerrain && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
            <planeGeometry args={[1200, 1200]} />
            <meshStandardMaterial color="#182336" roughness={0.95} metalness={0.0} />
          </mesh>
          <gridHelper args={[240, 24, '#274c77', '#182b45']} position={[0, 0.01, 0]} />
        </>
      )}
    </group>
  );
}
