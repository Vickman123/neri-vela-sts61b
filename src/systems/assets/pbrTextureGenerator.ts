/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import * as THREE from 'three';

export interface ProceduralPBRSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

const textureCache = new Map<string, ProceduralPBRSet>();

function seededNoise(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233 + seed * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

function makeCanvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return [canvas, canvas.getContext('2d')];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeat: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Genera mapas PBR procedurales (albedo, roughness, bump) ligeros y repetibles
 * para materiales planos del GLB sin modificar el archivo .glb en disco.
 */
export function getProceduralPBRSet(
  kind: 'concrete' | 'steel' | 'foam' | 'terrain' | 'road' | 'srb',
  size = 256
): ProceduralPBRSet {
  const key = `${kind}_${size}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [albedoC, aCtx] = makeCanvas(size);
  const [roughC, rCtx] = makeCanvas(size);
  const [bumpC, bCtx] = makeCanvas(size);

  if (aCtx && rCtx && bCtx) {
    const aImg = aCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const n1 = seededNoise(x, y, 1);
        const n2 = seededNoise(Math.floor(x / 4), Math.floor(y / 4), 2);
        const n3 = seededNoise(Math.floor(x / 16), Math.floor(y / 16), 3);

        let alb = 225;
        let rgh = 200;
        let bmp = 128;

        if (kind === 'concrete') {
          // Juntas de expansión y textura industrial de concreto
          const joint = x % 64 === 0 || y % 64 === 0 ? -36 : 0;
          const stain = (n3 - 0.5) * 26;
          const grit = (n1 - 0.5) * 18 + (n2 - 0.5) * 14;
          alb = Math.max(145, Math.min(248, 224 + grit + stain + joint));
          rgh = Math.max(185, Math.min(248, 215 + (n2 - 0.5) * 35));
          bmp = Math.max(60, Math.min(210, 128 + grit + joint * 1.4));
        } else if (kind === 'steel') {
          // Acero pintado industrial con vetas de acabado y variación de rugosidad
          const seam = y % 64 === 0 ? -24 : 0;
          const wear = (n3 - 0.5) * 22 + (n2 - 0.5) * 14;
          alb = Math.max(175, Math.min(250, 228 + wear + seam));
          rgh = Math.max(95, Math.min(185, 132 + (n2 - 0.5) * 48));
          bmp = Math.max(85, Math.min(180, 128 + (n1 - 0.5) * 14 + seam));
        } else if (kind === 'foam') {
          // Espuma aislante SOFI del Tanque Externo
          const grain = (n1 - 0.5) * 24 + (n2 - 0.5) * 18;
          alb = Math.max(190, Math.min(255, 232 + grain + (n3 - 0.5) * 18));
          rgh = Math.max(170, Math.min(235, 198 + (n2 - 0.5) * 32));
          bmp = Math.max(70, Math.min(200, 128 + grain * 1.6));
        } else if (kind === 'terrain') {
          // Terreno costero de Florida (pastizal y arena compactada)
          const patch = (n3 - 0.5) * 42 + (n2 - 0.5) * 26;
          alb = Math.max(155, Math.min(245, 212 + patch + (n1 - 0.5) * 16));
          rgh = Math.max(210, Math.min(252, 235 + (n2 - 0.5) * 22));
          bmp = Math.max(75, Math.min(195, 128 + (n2 - 0.5) * 32));
        } else if (kind === 'road') {
          // Vialidades y grava compactada del Crawlerway
          const gravel = (n1 - 0.5) * 30 + (n2 - 0.5) * 22;
          alb = Math.max(165, Math.min(245, 215 + gravel));
          rgh = Math.max(200, Math.min(250, 226 + (n1 - 0.5) * 24));
          bmp = Math.max(70, Math.min(205, 128 + gravel * 1.4));
        } else {
          // SRB blanco pintado con uniones sutiles
          const band = y % 128 < 2 ? -18 : 0;
          alb = Math.max(210, Math.min(255, 242 + (n2 - 0.5) * 10 + band));
          rgh = Math.max(105, Math.min(165, 128 + (n2 - 0.5) * 26));
          bmp = Math.max(100, Math.min(160, 128 + band));
        }

        aImg.data[idx] = alb;
        aImg.data[idx + 1] = alb;
        aImg.data[idx + 2] = alb;
        aImg.data[idx + 3] = 255;

        rImg.data[idx] = rgh;
        rImg.data[idx + 1] = rgh;
        rImg.data[idx + 2] = rgh;
        rImg.data[idx + 3] = 255;

        bImg.data[idx] = bmp;
        bImg.data[idx + 1] = bmp;
        bImg.data[idx + 2] = bmp;
        bImg.data[idx + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
  }

  const repeat = kind === 'terrain' ? 24 : kind === 'concrete' ? 10 : kind === 'road' ? 12 : 4;
  const set: ProceduralPBRSet = {
    map: finalizeTexture(albedoC, repeat, true),
    roughnessMap: finalizeTexture(roughC, repeat, false),
    bumpMap: finalizeTexture(bumpC, repeat, false),
  };

  textureCache.set(key, set);
  return set;
}

/**
 * Genera UVs cúbicos ligeros en tiempo de carga únicamente para mallas del GLB
 * que fueron exportadas sin atributo UV, permitiendo mapear texturas PBR reales.
 */
export function ensureBoxProjectedUVs(geometry: THREE.BufferGeometry): void {
  if (geometry.attributes.uv) return;
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  if (!pos || !norm) return;

  const uvs = new Float32Array(pos.count * 2);
  const scale = 0.08;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const nz = Math.abs(norm.getZ(i));

    if (ny >= nx && ny >= nz) {
      uvs[i * 2] = x * scale;
      uvs[i * 2 + 1] = z * scale;
    } else if (nx >= ny && nx >= nz) {
      uvs[i * 2] = z * scale;
      uvs[i * 2 + 1] = y * scale;
    } else {
      uvs[i * 2] = x * scale;
      uvs[i * 2 + 1] = y * scale;
    }
  }

  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}
