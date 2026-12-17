import { useAppStore } from '@/app/store';
import { AtmosphericSky } from './AtmosphericSky';
import { CumulusClouds } from './CumulusClouds';
import { DEFAULT_ENVIRONMENT_CONFIG } from './environmentConfig';

/**
 * Entorno atmosférico diurno de Kennedy Space Center (cielo procedural, nubes Cumulus y niebla).
 * Oculta el plano/grilla de respaldo cuando el GLB aporta Terrain_Mesh para evitar z-fighting.
 */
export function PadEnvironment() {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const hasLoadedTerrain = assetStatus === 'loaded';

  return (
    <group name="Pad_Environment">
      <AtmosphericSky config={DEFAULT_ENVIRONMENT_CONFIG} />
      <CumulusClouds config={DEFAULT_ENVIRONMENT_CONFIG} />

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
