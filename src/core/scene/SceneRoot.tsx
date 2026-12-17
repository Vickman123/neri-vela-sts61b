/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { CAMERA_CONFIG, RENDERER_CONFIG } from '@/core/engine/rendererConfig';
import { PostProcessingEffects, sceneRenderStats } from '@/core/engine/PostProcessingEffects';
import { PadLighting } from '@/core/lighting/PadLighting';
import { CameraRig } from '@/core/camera/CameraRig';
import { PadEnvironment } from '@/experience/environment/PadEnvironment';
import { LaunchComplexModel } from '@/experience/launch-complex/LaunchComplexModel';
import { MLPServiceStairTower } from '@/experience/launch-complex/MLPServiceStairTower';
import { FSSIndustrialElevator } from '@/experience/launch-complex/FSSIndustrialElevator';
import { CharacterSlot } from '@/experience/characters/CharacterSlot';
import { XRControllers } from '@/xr/controllers/XRControllers';
import { attachVRSessionToRenderer } from '@/xr/session/webxrSupport';
import { computeSafeVRTeleportPoint } from '@/xr/locomotion/teleportSystem';

export interface SceneRootProps {
  onRendererReady: (gl: THREE.WebGLRenderer) => void;
}

function XRLifecycleBridge({ onRendererReady }: SceneRootProps) {
  const { gl, scene, camera } = useThree();
  const xrRigRef = useRef<THREE.Group>(null);
  const xrSupported = useAppStore((s) => s.xrSupported);
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const pendingXRSession = useAppStore((s) => s.pendingXRSession);
  const setXRSessionActive = useAppStore((s) => s.setXRSessionActive);
  const setPendingXRSession = useAppStore((s) => s.setPendingXRSession);
  const setSceneMetrics = useAppStore((s) => s.setSceneMetrics);

  // Acumuladores sin asignaciones por frame para muestrear FPS cada 500 ms
  const framesRef = useRef(0);
  const elapsedRef = useRef(0);

  useEffect(() => {
    onRendererReady(gl);
  }, [gl, onRendererReady]);

  useEffect(() => {
    gl.xr.enabled = Boolean(xrSupported);

    const handleSessionStart = () => setXRSessionActive(true);
    const handleSessionEnd = () => {
      setXRSessionActive(false);
      setPendingXRSession(null);
    };

    gl.xr.addEventListener('sessionstart', handleSessionStart);
    gl.xr.addEventListener('sessionend', handleSessionEnd);

    return () => {
      gl.xr.removeEventListener('sessionstart', handleSessionStart);
      gl.xr.removeEventListener('sessionend', handleSessionEnd);
    };
  }, [gl, xrSupported, setXRSessionActive, setPendingXRSession]);

  // Vincula una sesión WebXR iniciada desde StartScreen en cuanto el renderer está listo
  useEffect(() => {
    if (!pendingXRSession) return;
    void attachVRSessionToRenderer(gl, pendingXRSession).then(() => {
      setPendingXRSession(null);
    });
  }, [gl, pendingXRSession, setPendingXRSession]);

  // Ubica al usuario en escala real 1:1 sobre el apron de concreto frente al Atlantis en VR
  useEffect(() => {
    const rig = xrRigRef.current;
    if (!rig) return;

    if (xrSessionActive) {
      rig.add(camera);
      return () => {
        scene.add(camera);
      };
    }
  }, [xrSessionActive, camera, scene]);

  useFrame((_, delta) => {
    framesRef.current += 1;
    elapsedRef.current += delta;

    if (elapsedRef.current >= 0.5) {
      const fps = Math.round(framesRef.current / elapsedRef.current);
      const frameTimeMs = Number(((elapsedRef.current / framesRef.current) * 1000).toFixed(1));
      framesRef.current = 0;
      elapsedRef.current = 0;

      const state = useAppStore.getState();
      const current = state.sceneMetrics;
      if (current) {
        const usingComposer = !state.xrSessionActive && state.graphicsProfile === 'desktop';
        const calls = usingComposer ? sceneRenderStats.calls : gl.info.render.calls;
        const triangles = usingComposer ? sceneRenderStats.triangles : gl.info.render.triangles;
        setSceneMetrics({
          ...current,
          fps,
          frameTimeMs,
          drawCalls: calls > 10 ? calls : current.meshes,
          triangles: triangles > 100 ? triangles : current.triangles,
          textures: gl.info.memory.textures,
          geometries: gl.info.memory.geometries,
        });
      }
    }
  });

  const handleControllerSelect = (_index: number, ray: THREE.Ray) => {
    const rig = xrRigRef.current;
    if (!rig || !useAppStore.getState().xrSessionActive) return;
    const target = computeSafeVRTeleportPoint(ray, useAppStore.getState().colliders);
    if (target && target.valid) {
      rig.position.set(target.point.x, target.point.y, target.point.z);
    }
  };

  return (
    <group
      ref={xrRigRef}
      name="XR_User_Rig"
      position={CAMERA_CONFIG.xrRigInitialPosition}
      rotation={[0, CAMERA_CONFIG.xrRigInitialYawRad, 0]}
    >
      <XRControllers onSelect={handleControllerSelect} />
    </group>
  );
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
      {active && (
        <>
          <MLPServiceStairTower />
          <FSSIndustrialElevator />
        </>
      )}
      <CharacterSlot />
      <CameraRig />
      <PostProcessingEffects />
    </Canvas>
  );
}
