import { useCallback } from 'react';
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
