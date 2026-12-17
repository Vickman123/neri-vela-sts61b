/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useCallback, useEffect } from 'react';
import { useAppStore } from '@/app/store';
import { useWebXRSupport } from '@/hooks/useWebXRSupport';
import { StartScreen } from '@/components/interface/StartScreen';
import { ExperienceViewport } from '@/components/experience/ExperienceViewport';
import { requestVRSession } from '@/xr/session/webxrSupport';

export function App() {
  useWebXRSupport();

  const viewMode = useAppStore((s) => s.viewMode);
  const setViewMode = useAppStore((s) => s.setViewMode);
  const setPendingXRSession = useAppStore((s) => s.setPendingXRSession);

  // Protección anti-copy básica en cliente (clic derecho, arrastre y atajos de copia/guardado)
  useEffect(() => {
    const preventContext = (e: MouseEvent) => e.preventDefault();
    const preventDrag = (e: DragEvent) => e.preventDefault();
    const preventCopyShortcuts = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ['c', 's', 'u'].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', preventContext);
    document.addEventListener('dragstart', preventDrag);
    document.addEventListener('keydown', preventCopyShortcuts);

    return () => {
      document.removeEventListener('contextmenu', preventContext);
      document.removeEventListener('dragstart', preventDrag);
      document.removeEventListener('keydown', preventCopyShortcuts);
    };
  }, []);

  const handleStartDesktop = useCallback(() => {
    setViewMode('desktop');
  }, [setViewMode]);

  const handleStartVR = useCallback(async () => {
    try {
      const session = await requestVRSession();
      setPendingXRSession(session);
      setViewMode('vr');
    } catch {
      setViewMode('desktop');
    }
  }, [setPendingXRSession, setViewMode]);

  if (viewMode === 'landing') {
    return <StartScreen onStartDesktop={handleStartDesktop} onStartVR={handleStartVR} />;
  }

  return <ExperienceViewport />;
}
