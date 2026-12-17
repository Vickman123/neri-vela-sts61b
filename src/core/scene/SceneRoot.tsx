import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { CAMERA_CONFIG, RENDERER_CONFIG } from '@/core/engine/rendererConfig';
import { PadLighting } from '@/core/lighting/PadLighting';
import { CameraRig } from '@/core/camera/CameraRig';
import { PadEnvironment } from '@/experience/environment/PadEnvironment';
import { LaunchComplexModel } from '@/experience/launch-complex/LaunchComplexModel';
import { XRControllers } from '@/xr/controllers/XRControllers';

export interface SceneRootProps {
  onRendererReady: (gl: THREE.WebGLRenderer) => void;
}

function XRLifecycleBridge({ onRendererReady }: SceneRootProps) {
  const { gl } = useThree();
  const xrSupported = useAppStore((s) => s.xrSupported);
  const assetStatus = useAppStore((s) => s.assetStatus);
  const setXRSessionActive = useAppStore((s) => s.setXRSessionActive);
  const setSceneMetrics = useAppStore((s) => s.setSceneMetrics);

  useEffect(() => {
    onRendererReady(gl);
  }, [gl, onRendererReady]);

  useEffect(() => {
    if (assetStatus !== 'loaded') return;
    const rafId = requestAnimationFrame(() => {
      const current = useAppStore.getState().sceneMetrics;
      if (current) {
        setSceneMetrics({
          ...current,
          drawCalls: gl.info.render.calls,
          textures: gl.info.memory.textures,
        });
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [assetStatus, gl, setSceneMetrics]);

  useEffect(() => {
    gl.xr.enabled = Boolean(xrSupported);

    const handleSessionStart = () => setXRSessionActive(true);
    const handleSessionEnd = () => setXRSessionActive(false);

    gl.xr.addEventListener('sessionstart', handleSessionStart);
    gl.xr.addEventListener('sessionend', handleSessionEnd);

    return () => {
      gl.xr.removeEventListener('sessionstart', handleSessionStart);
      gl.xr.removeEventListener('sessionend', handleSessionEnd);
    };
  }, [gl, xrSupported, setXRSessionActive]);

  return null;
}

export function SceneRoot({ onRendererReady }: SceneRootProps) {
  const viewMode = useAppStore((s) => s.viewMode);
  const active = viewMode !== 'landing';

  return (
    <Canvas
      dpr={RENDERER_CONFIG.dpr}
      shadows={RENDERER_CONFIG.shadows}
      camera={{
        fov: CAMERA_CONFIG.fov,
        near: CAMERA_CONFIG.near,
        far: CAMERA_CONFIG.far,
        position: CAMERA_CONFIG.desktopInitialPosition,
      }}
      gl={{
        antialias: RENDERER_CONFIG.antialias,
        powerPreference: RENDERER_CONFIG.powerPreference,
        toneMapping: RENDERER_CONFIG.toneMapping,
        toneMappingExposure: RENDERER_CONFIG.toneMappingExposure,
        outputColorSpace: RENDERER_CONFIG.outputColorSpace,
      }}
    >
      <XRLifecycleBridge onRendererReady={onRendererReady} />
      <PadLighting />
      <PadEnvironment />
      <LaunchComplexModel active={active} />
      <CameraRig />
      <XRControllers />
    </Canvas>
  );
}
