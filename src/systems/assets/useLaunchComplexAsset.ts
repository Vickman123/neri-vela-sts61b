/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { useAppStore } from '@/app/store';
import { MISSION_METADATA } from '@/data/missionInfo';
import { disposeObject3D } from '@/utils/dispose';
import { buildStructuralColliders } from '@/systems/interaction/collisionSystem';
import { loadLaunchComplexGLB } from './glbLoader';

/**
 * Carga el modelo GLB principal de forma controlada y libera recursos al desmontar.
 */
export function useLaunchComplexAsset(enabled: boolean): THREE.Group | null {
  const [modelScene, setModelScene] = useState<THREE.Group | null>(null);
  const setAssetStatus = useAppStore((s) => s.setAssetStatus);
  const setLoadProgress = useAppStore((s) => s.setLoadProgress);
  const setSceneMetrics = useAppStore((s) => s.setSceneMetrics);
  const setColliders = useAppStore((s) => s.setColliders);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    let loadedRoot: THREE.Group | null = null;

    setAssetStatus('checking', null);
    setLoadProgress(0);

    loadLaunchComplexGLB(MISSION_METADATA.modelPath, (pct) => {
      if (!cancelled) {
        setAssetStatus('loading', null);
        setLoadProgress(pct);
      }
    })
      .then((res) => {
        if (cancelled) {
          disposeObject3D(res.scene);
          return;
        }
        if (res.status === 'missing') {
          setModelScene(null);
          setSceneMetrics(null);
          setAssetStatus(
            'missing',
            `Archivo no encontrado en ${MISSION_METADATA.modelPath}. Coloca el GLB exportado desde Blender en public/models/ para visualizar el complejo.`
          );
          return;
        }
        loadedRoot = res.scene;
        if (res.scene) {
          setColliders(buildStructuralColliders(res.scene));
        }
        setModelScene(res.scene);
        setSceneMetrics(res.metrics);
        setLoadProgress(100);
        setAssetStatus('loaded', null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Error desconocido al cargar GLB';
        setModelScene(null);
        setSceneMetrics(null);
        setAssetStatus('error', message);
      });

    return () => {
      cancelled = true;
      disposeObject3D(loadedRoot);
    };
  }, [enabled, setAssetStatus, setLoadProgress, setSceneMetrics]);

  return modelScene;
}
