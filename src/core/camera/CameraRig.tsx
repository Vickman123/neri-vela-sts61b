/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { OrbitControls } from '@react-three/drei';
import { useAppStore } from '@/app/store';
import { CAMERA_CONFIG } from '@/core/engine/rendererConfig';

/**
 * Controla la navegación en escritorio mediante OrbitControls.
 * En sesión WebXR activa se desactiva OrbitControls para ceder el control al visor HMD.
 */
export function CameraRig() {
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);

  if (xrSessionActive) {
    return null;
  }

  return (
    <OrbitControls
      makeDefault
      target={CAMERA_CONFIG.desktopInitialTarget}
      enableDamping
      dampingFactor={0.06}
      minDistance={12}
      maxDistance={420}
      maxPolarAngle={Math.PI * 0.495}
    />
  );
}
