/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useAppStore } from '@/app/store';
import { FirstPersonControls } from './FirstPersonControls';

/**
 * Controla la exploración en primera persona en escritorio.
 * En sesión WebXR activa cede el control absoluto al visor HMD (6DoF).
 */
export function CameraRig() {
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);

  if (xrSessionActive) {
    return null;
  }

  return <FirstPersonControls />;
}
