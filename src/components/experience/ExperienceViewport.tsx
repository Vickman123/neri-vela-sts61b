/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { useAppStore } from '@/app/store';
import { SceneRoot } from '@/core/scene/SceneRoot';
import { LoadingOverlay } from '@/components/loading/LoadingOverlay';
import { HUD } from '@/components/interface/HUD';
import { enterVRSession, exitVRSession } from '@/xr/session/webxrSupport';

export function ExperienceViewport() {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const transitionOverlayRef = useRef<HTMLDivElement>(null);
  const [vrError, setVrError] = useState<string | null>(null);
  const [showTransition, setShowTransition] = useState(true);
  const setViewMode = useAppStore((s) => s.setViewMode);

  // Transición cinematográfica CRT de entrada al escenario 3D
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !transitionOverlayRef.current) {
      setShowTransition(false);
      return;
    }

    const tween = gsap.fromTo(
      transitionOverlayRef.current,
      { opacity: 1 },
      {
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        onComplete: () => setShowTransition(false),
      }
    );

    return () => {
      tween.kill();
    };
  }, []);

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

  const handleExitVR = useCallback(async () => {
    setVrError(null);
    if (!rendererRef.current) return;
    try {
      await exitVRSession(rendererRef.current);
      setViewMode('desktop');
    } catch (err) {
      setVrError(err instanceof Error ? err.message : 'No se pudo finalizar la sesión WebXR.');
    }
  }, [setViewMode]);

  const handleExitToMenu = useCallback(() => {
    if (rendererRef.current?.xr.isPresenting) {
      void exitVRSession(rendererRef.current);
    }
    setViewMode('landing');
  }, [setViewMode]);

  return (
    <div className="relative h-full w-full bg-[#070b14]">
      <SceneRoot onRendererReady={handleRendererReady} />
      <LoadingOverlay />
      <HUD
        onExitToMenu={handleExitToMenu}
        onEnterVR={handleEnterVR}
        onExitVR={handleExitVR}
        vrError={vrError}
      />

      {showTransition && (
        <div
          ref={transitionOverlayRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 bg-[#040914]"
        >
          <div className="crt-scanlines opacity-60" />
        </div>
      )}
    </div>
  );
}
