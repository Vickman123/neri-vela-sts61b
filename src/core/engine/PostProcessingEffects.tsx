/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { useAppStore } from '@/app/store';

export const sceneRenderStats = {
  calls: 0,
  triangles: 0,
};

/**
 * Pass ligero que captura gl.info.render justo después de RenderPass
 * (antes de que UnrealBloomPass y OutputPass sobrescriban renderer.info).
 */
class StatsCapturePass extends Pass {
  public needsSwap = false;

  public render(renderer: THREE.WebGLRenderer): void {
    sceneRenderStats.calls = renderer.info.render.calls;
    sceneRenderStats.triangles = renderer.info.render.triangles;
  }
}

/**
 * Postprocesamiento ligero exclusivo del perfil Escritorio:
 * - Bloom solar ultra discreto (threshold 1.35, strength 0.03) sin halos blancos
 * - OutputPass (ACESFilmicToneMapping + sRGB)
 * Se desactiva automáticamente en Meta Quest 3S / WebXR.
 */
export function PostProcessingEffects() {
  const { gl, scene, camera, size } = useThree();
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const graphicsProfile = useAppStore((s) => s.graphicsProfile);
  const enabled = !xrSessionActive && graphicsProfile === 'desktop';

  const composerRef = useRef<EffectComposer | null>(null);

  useEffect(() => {
    if (!enabled) {
      gl.info.autoReset = true;
      composerRef.current?.dispose();
      composerRef.current = null;
      return;
    }

    gl.info.autoReset = false;

    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const statsPass = new StatsCapturePass();
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.03,
      0.25,
      1.35
    );
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(statsPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.setSize(size.width, size.height);
    composerRef.current = composer;

    return () => {
      gl.info.autoReset = true;
      composer.dispose();
      composerRef.current = null;
    };
  }, [enabled, gl, scene, camera, size.width, size.height]);

  useFrame(() => {
    if (enabled && composerRef.current) {
      gl.info.reset();
      composerRef.current.render();
    }
  }, 1);

  return null;
}
