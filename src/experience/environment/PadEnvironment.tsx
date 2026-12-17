import { useAppStore } from '@/app/store';

/**
 * Entorno base diurno inspirado en Kennedy Space Center (cielo atmosférico y niebla de horizonte).
 * Oculta el suelo y grilla de referencia cuando el GLB ya aporta Terrain_Mesh para evitar z-fighting.
 */
export function PadEnvironment() {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const hasLoadedTerrain = assetStatus === 'loaded';

  return (
    <group name="Pad_Environment">
      <color attach="background" args={['#9db3c9']} />
      <fog attach="fog" args={['#9db3c9', 420, 1350]} />

      {!hasLoadedTerrain && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
            <planeGeometry args={[1200, 1200]} />
            <meshStandardMaterial color="#586353" roughness={0.95} metalness={0.0} />
          </mesh>
          <gridHelper args={[240, 24, '#3e5c76', '#4a5d6e']} position={[0, 0.01, 0]} />
        </>
      )}
    </group>
  );
}
