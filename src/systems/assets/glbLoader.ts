/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { SceneMetrics } from '@/app/store';
import { ensureBoxProjectedUVs, getProceduralPBRSet } from './pbrTextureGenerator';

export interface LoadedGLBResult {
  status: 'loaded' | 'missing';
  scene: THREE.Group | null;
  metrics: SceneMetrics | null;
}

/**
 * Verifica primero si el archivo GLB existe realmente (evitando falsos positivos
 * por el fallback HTML de Vite SPA) y lo carga sin alterar geometría ni proporciones.
 * Aplica únicamente normalizaciones de compatibilidad Three.js (canales UV y normalMap inválido).
 */
export async function loadLaunchComplexGLB(
  url: string,
  onProgress?: (percent: number) => void
): Promise<LoadedGLBResult> {
  const startTime = performance.now();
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
  const loadTimeMs = Math.round(performance.now() - startTime);
  const metrics = collectSceneMetrics(gltf.scene, loadTimeMs);

  return {
    status: 'loaded',
    scene: gltf.scene,
    metrics,
  };
}

/**
 * Normaliza en tiempo de carga sin modificar el .glb en disco:
 * 1) Canales UV negativos (texCoord: -1) -> canal 0.
 * 2) Desacopla normalMap cuando Blender exportó erróneamente el mapa de rugosidad
 *    en escala de grises (Atlantis_Exterior_Atlas_Roughness) como normalTexture,
 *    lo cual invertía normales por cara en Three.js.
 * 3) Verifica colorSpace de texturas (sRGB para albedo, NoColorSpace para roughness/metalness).
 */
function normalizeGLTFMaterials(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;

    ensureBoxProjectedUVs(obj.geometry);

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    const isDecal = obj.name.startsWith('Decal_');
    obj.castShadow = !isDecal;
    obj.receiveShadow = !isDecal;

    for (const mat of mats) {
      if (!(mat instanceof THREE.MeshStandardMaterial)) continue;

      if (mat.map) {
        if (mat.map.channel < 0) mat.map.channel = 0;
        mat.map.colorSpace = THREE.SRGBColorSpace;
      }

      if (mat.roughnessMap) {
        if (mat.roughnessMap.channel < 0) mat.roughnessMap.channel = 0;
        mat.roughnessMap.colorSpace = THREE.NoColorSpace;
      }

      if (mat.metalnessMap) {
        if (mat.metalnessMap.channel < 0) mat.metalnessMap.channel = 0;
        mat.metalnessMap.colorSpace = THREE.NoColorSpace;
      }

      if (mat.normalMap) {
        const texName = mat.normalMap.name || mat.normalMap.userData?.name || '';
        if (texName.includes('Roughness')) {
          mat.normalMap = null;
          mat.needsUpdate = true;
        } else if (mat.normalMap.channel < 0) {
          mat.normalMap.channel = 0;
        }
      }

      if (mat.name === 'Mat_Atlantis_Decals') {
        mat.transparent = false;
        mat.alphaTest = 0.45;
        mat.needsUpdate = true;
      } else if (!mat.map) {
        applyProceduralPBRToFlatMaterial(mat);
      }
    }
  });
}

function applyProceduralPBRToFlatMaterial(mat: THREE.MeshStandardMaterial): void {
  let kind: 'concrete' | 'steel' | 'foam' | 'terrain' | 'road' | 'srb' | null = null;
  let bumpScale = 0.025;

  if (mat.name.includes('Concrete')) {
    kind = 'concrete';
    bumpScale = 0.04;
  } else if (mat.name.includes('Steel') || mat.name.includes('Infrastructure')) {
    kind = 'steel';
    bumpScale = 0.02;
  } else if (mat.name.includes('ExternalTank') || mat.name.includes('Intertank')) {
    kind = 'foam';
    bumpScale = 0.035;
  } else if (mat.name.includes('Terrain')) {
    kind = 'terrain';
    bumpScale = 0.05;
  } else if (mat.name.includes('Road') || mat.name.includes('Crawlerway')) {
    kind = 'road';
    bumpScale = 0.045;
  } else if (mat.name.includes('SRB_White')) {
    kind = 'srb';
    bumpScale = 0.012;
  }

  if (!kind) return;

  const pbr = getProceduralPBRSet(kind);
  mat.map = pbr.map;
  mat.roughnessMap = pbr.roughnessMap;
  mat.bumpMap = pbr.bumpMap;
  mat.bumpScale = bumpScale;
  mat.needsUpdate = true;
}

function collectSceneMetrics(root: THREE.Object3D, loadTimeMs: number): SceneMetrics {
  let meshes = 0;
  let triangles = 0;
  const textureSet = new Set<string>();

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      meshes += 1;
      const geo = obj.geometry;
      if (geo.index) {
        triangles += geo.index.count / 3;
      } else if (geo.attributes.position) {
        triangles += geo.attributes.position.count / 3;
      }
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat) continue;
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture) {
            textureSet.add(value.uuid);
          }
        }
      }
    }
  });

  return {
    fps: 0,
    frameTimeMs: 0,
    drawCalls: meshes,
    triangles: Math.round(triangles),
    meshes,
    textures: textureSet.size,
    geometries: meshes,
    loadTimeMs,
  };
}
