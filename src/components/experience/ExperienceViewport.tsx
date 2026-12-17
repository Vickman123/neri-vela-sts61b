import { useCallback, useRef, useState } from 'react';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { SceneRoot } from '@/core/scene/SceneRoot';
import { LoadingOverlay } from '@/components/loading/LoadingOverlay';
import { HUD } from '@/components/interface/HUD';
import { enterVRSession } from '@/xr/session/webxrSupport';

export function ExperienceViewport() {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [vrError, setVrError] = useState<string | null>(null);
  const setViewMode = useAppStore((s) => s.setViewMode);

  const handleRendererReady = useCallback((gl: THREE.WebGLRenderer) => {
    rendererRef.current = gl;
  }, []);

  const handleEnterVR = useCallback(async () => {
    setVrError(null);
    if (!rendererRef.current) {
      setVrError('Renderer WebGL aún no inicializado.');
      return;
    }
    try {
      await enterVRSession(rendererRef.current);
      setViewMode('vr');
    } catch (err) {
      setVrError(err instanceof Error ? err.message : 'No se pudo iniciar la sesión WebXR.');
    }
  }, [setViewMode]);

  const handleExitToMenu = useCallback(() => {
    setViewMode('landing');
  }, [setViewMode]);

  return (
    <div className="relative h-full w-full bg-[#070b14]">
      <SceneRoot onRendererReady={handleRendererReady} />
      <LoadingOverlay />
      <HUD onExitToMenu={handleExitToMenu} onEnterVR={handleEnterVR} vrError={vrError} />
    </div>
  );
}
