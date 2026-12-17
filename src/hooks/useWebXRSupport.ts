/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect } from 'react';
import { useAppStore } from '@/app/store';
import { checkWebXRSupport } from '@/xr/session/webxrSupport';

export function useWebXRSupport(): void {
  const setXRSupport = useAppStore((s) => s.setXRSupport);

  useEffect(() => {
    let active = true;

    const verify = async () => {
      const result = await checkWebXRSupport();
      if (active) {
        setXRSupport(result.supported, result.reason);
      }
    };

    void verify();

    const xr = typeof navigator !== 'undefined' ? navigator.xr : undefined;
    xr?.addEventListener?.('devicechange', verify);

    return () => {
      active = false;
      xr?.removeEventListener?.('devicechange', verify);
    };
  }, [setXRSupport]);
}
