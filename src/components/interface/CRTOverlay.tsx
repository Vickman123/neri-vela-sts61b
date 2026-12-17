/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import type { CSSProperties } from 'react';
import { useAppStore } from '@/app/store';

/**
 * Capa visual CRT independiente mediante CSS (pointer-events: none).
 * Respeta intensidad configurable, desactivación manual y prefers-reduced-motion.
 */
export function CRTOverlay() {
  const crtEnabled = useAppStore((s) => s.crtEnabled);
  const crtIntensity = useAppStore((s) => s.crtIntensity);

  if (!crtEnabled || crtIntensity <= 0) {
    return null;
  }

  const style = {
    '--crt-intensity': crtIntensity,
  } as CSSProperties;

  return (
    <div className="crt-layer" style={style} aria-hidden="true">
      <div className="crt-scanlines" />
      <div className="crt-noise" />
      <div className="crt-flicker" />
      <div className="crt-interference" />
      <div className="crt-chromatic" />
      <div className="crt-vignette" />
    </div>
  );
}
