import { useCallback } from 'react';
import { useAppStore } from '@/app/store';
import { useWebXRSupport } from '@/hooks/useWebXRSupport';
import { StartScreen } from '@/components/interface/StartScreen';
import { ExperienceViewport } from '@/components/experience/ExperienceViewport';

export function App() {
  useWebXRSupport();

  const viewMode = useAppStore((s) => s.viewMode);
  const setViewMode = useAppStore((s) => s.setViewMode);

  const handleStartDesktop = useCallback(() => {
    setViewMode('desktop');
  }, [setViewMode]);

  const handleStartVR = useCallback(() => {
    setViewMode('vr');
  }, [setViewMode]);

  if (viewMode === 'landing') {
    return <StartScreen onStartDesktop={handleStartDesktop} onStartVR={handleStartVR} />;
  }

  return <ExperienceViewport />;
}
