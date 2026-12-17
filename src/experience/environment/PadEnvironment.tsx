import { useMemo } from 'react';
import { useAppStore } from '@/app/store';
import { AtmosphericSky } from './AtmosphericSky';
import { CumulusClouds } from './CumulusClouds';
import { DEFAULT_ENVIRONMENT_CONFIG } from './environmentConfig';

/**
 * Entorno atmosférico diurno de Kennedy Space Center (cielo procedural, nubes Cumulus y niebla).
 * En sesión VR activa aplica perfil optimizado para Meta Quest 3S (reduce densidad de nubes).
 */
export function PadEnvironment() {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const hasLoadedTerrain = assetStatus === 'loaded';

  const envConfig = useMemo(() => {
    if (!xrSessionActive) return DEFAULT_ENVIRONMENT_CONFIG;
    return {
      ...DEFAULT_ENVIRONMENT_CONFIG,
      quality: 'medium' as const,
      cloudDensity: 0.5,
    };
  }, [xrSessionActive]);

  return (
    <group name="Pad_Environment">
      <AtmosphericSky config={envConfig} />
      <CumulusClouds config={envConfig} />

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
