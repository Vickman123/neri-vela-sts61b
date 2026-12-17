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
import { useAppStore } from '@/app/store';

/**
 * Postprocesamiento ligero exclusivo del perfil Escritorio:
 * - Bloom solar muy sutil (threshold 0.92, strength 0.12)
 * - OutputPass (ACESFilmicToneMapping + sRGB)
 * Se desactiva automáticamente en Meta Quest 3S / WebXR para priorizar 72-90 FPS.
 */
export function PostProcessingEffects() {
  const { gl, scene, camera, size } = useThree();
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const graphicsProfile = useAppStore((s) => s.graphicsProfile);
  const enabled = !xrSessionActive && graphicsProfile === 'desktop';

  const composerRef = useRef<EffectComposer | null>(null);

  useEffect(() => {
    if (!enabled) {
      composerRef.current?.dispose();
      composerRef.current = null;
      return;
    }

    const composer = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      0.06,
      0.28,
      1.15
    );
    const outputPass = new OutputPass();

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(outputPass);
    composer.setSize(size.width, size.height);
    composerRef.current = composer;

    return () => {
      composer.dispose();
      composerRef.current = null;
    };
  }, [enabled, gl, scene, camera, size.width, size.height]);

  useFrame(() => {
    if (enabled && composerRef.current) {
      composerRef.current.render();
    }
  }, 1);

  return null;
}
