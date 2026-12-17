/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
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
  const graphicsProfile = useAppStore((s) => s.graphicsProfile);
  const cloudQuality = useAppStore((s) => s.cloudQuality);
  const hasLoadedTerrain = assetStatus === 'loaded';

  const envConfig = useMemo(() => {
    if (xrSessionActive || graphicsProfile === 'quest3s') {
      return {
        ...DEFAULT_ENVIRONMENT_CONFIG,
        quality: cloudQuality === 'low' ? ('low' as const) : ('medium' as const),
        cloudDensity: cloudQuality === 'low' ? 0 : 0.5,
      };
    }
    return {
      ...DEFAULT_ENVIRONMENT_CONFIG,
      quality: cloudQuality,
      cloudDensity: cloudQuality === 'low' ? 0 : DEFAULT_ENVIRONMENT_CONFIG.cloudDensity,
    };
  }, [xrSessionActive, graphicsProfile, cloudQuality]);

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
