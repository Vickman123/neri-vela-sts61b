import { useLaunchComplexAsset } from '@/systems/assets/useLaunchComplexAsset';

export interface LaunchComplexModelProps {
  active: boolean;
}

/**
 * Monta el modelo GLB del complejo LC-39A / Atlantis v17 sin modificar
 * materiales, texturas, geometría ni escala original.
 */
export function LaunchComplexModel({ active }: LaunchComplexModelProps) {
  const modelScene = useLaunchComplexAsset(active);

  if (!modelScene) {
    return null;
  }

  return <primitive object={modelScene} />;
}
