import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { SceneMetrics } from '@/app/store';

export interface LoadedGLBResult {
  status: 'loaded' | 'missing';
  scene: THREE.Group | null;
  metrics: SceneMetrics | null;
}

/**
 * Verifica primero si el archivo GLB existe realmente (evitando falsos positivos
 * por el fallback HTML de Vite SPA) y lo carga sin alterar materiales,
 * texturas, geometría ni proporciones.
 */
export async function loadLaunchComplexGLB(
  url: string,
  onProgress?: (percent: number) => void
): Promise<LoadedGLBResult> {
  const headResp = await fetch(url, { method: 'HEAD' });
  const contentType = headResp.headers.get('content-type') ?? '';

  if (!headResp.ok || contentType.includes('text/html')) {
    return { status: 'missing', scene: null, metrics: null };
  }

  const loader = new GLTFLoader();

  const gltf = await new Promise<GLTF>((resolve, reject) => {
    loader.load(
      url,
      (result) => resolve(result),
      (event) => {
        if (onProgress && event.lengthComputable && event.total > 0) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      },
      (err) => reject(err)
    );
  });

  normalizeGLTFMaterials(gltf.scene);
  const metrics = collectSceneMetrics(gltf.scene);

  return {
    status: 'loaded',
    scene: gltf.scene,
    metrics,
  };
}

/**
 * Corrige únicamente canales UV inválidos (texCoord: -1) en tiempo de carga
 * sin alterar materiales, texturas, geometría ni proporciones del GLB original.
 */
function normalizeGLTFMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;
      const textures = [mat.map, mat.normalMap, mat.roughnessMap, mat.metalnessMap];
      for (const tex of textures) {
        if (tex && tex.channel < 0) {
          tex.channel = 0;
        }
      }
    }
  });
}

function collectSceneMetrics(root: THREE.Object3D): SceneMetrics {
  let meshes = 0;
  let triangles = 0;

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshes += 1;
      const geo = obj.geometry;
      if (geo.index) {
        triangles += geo.index.count / 3;
      } else if (geo.attributes.position) {
        triangles += geo.attributes.position.count / 3;
      }
    }
  });

  return {
    drawCalls: meshes,
    triangles: Math.round(triangles),
    meshes,
  };
}
