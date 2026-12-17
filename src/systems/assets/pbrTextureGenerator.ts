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
 * Genera mapas PBR multi-escala (512x512) con desgaste discreto, juntas de expansión,
 * huellas de rodamiento en vialidades y variación de rugosidad realista.
 */
export function getProceduralPBRSet(
  kind: 'concrete' | 'steel' | 'foam' | 'terrain' | 'road' | 'srb',
  size = 512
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
        const n3 = seededNoise(Math.floor(x / 24), Math.floor(y / 24), 3);
        const nMacro = seededNoise(Math.floor(x / 64), Math.floor(y / 64), 7);

        let alb = 225;
        let rgh = 200;
        let bmp = 128;

        if (kind === 'concrete') {
          const joint = x % 128 === 0 || y % 128 === 0 ? -32 : 0;
          const stain = (nMacro - 0.5) * 28 + (n3 - 0.5) * 18;
          const grit = (n1 - 0.5) * 14 + (n2 - 0.5) * 12;
          alb = Math.max(150, Math.min(242, 222 + grit + stain + joint));
          rgh = Math.max(190, Math.min(248, 218 + (n3 - 0.5) * 28));
          bmp = Math.max(65, Math.min(205, 128 + grit + joint * 1.3));
        } else if (kind === 'steel') {
          const seam = y % 128 === 0 || x % 256 === 0 ? -20 : 0;
          const wear = (nMacro - 0.5) * 20 + (n3 - 0.5) * 16 + (n2 - 0.5) * 10;
          alb = Math.max(178, Math.min(245, 226 + wear + seam));
          rgh = Math.max(105, Math.min(190, 142 + (n3 - 0.5) * 40));
          bmp = Math.max(90, Math.min(175, 128 + (n1 - 0.5) * 12 + seam));
        } else if (kind === 'foam') {
          const grain = (n1 - 0.5) * 20 + (n2 - 0.5) * 16 + (nMacro - 0.5) * 14;
          alb = Math.max(192, Math.min(252, 232 + grain));
          rgh = Math.max(175, Math.min(238, 205 + (n3 - 0.5) * 28));
          bmp = Math.max(75, Math.min(195, 128 + grain * 1.4));
        } else if (kind === 'terrain') {
          const patch = (nMacro - 0.5) * 36 + (n3 - 0.5) * 24 + (n2 - 0.5) * 14;
          alb = Math.max(152, Math.min(240, 210 + patch + (n1 - 0.5) * 12));
          rgh = Math.max(212, Math.min(252, 236 + (n3 - 0.5) * 18));
          bmp = Math.max(80, Math.min(190, 128 + (n2 - 0.5) * 28));
        } else if (kind === 'road') {
          // Vialidades con huellas de rodamiento sutiles del Crawler-Transporter
          const track =
            Math.abs((x % 256) - 64) < 18 || Math.abs((x % 256) - 192) < 18 ? -16 : 0;
          const gravel = (n1 - 0.5) * 26 + (n2 - 0.5) * 18 + (nMacro - 0.5) * 16;
          alb = Math.max(155, Math.min(240, 214 + gravel + track));
          rgh = Math.max(200, Math.min(250, 228 + (n3 - 0.5) * 22));
          bmp = Math.max(75, Math.min(200, 128 + gravel * 1.3 + track * 0.5));
        } else {
          const band = y % 256 < 2 ? -14 : 0;
          alb = Math.max(212, Math.min(250, 240 + (n3 - 0.5) * 10 + band));
          rgh = Math.max(115, Math.min(172, 138 + (n2 - 0.5) * 24));
          bmp = Math.max(105, Math.min(155, 128 + band));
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

  const repeat = kind === 'terrain' ? 18 : kind === 'concrete' ? 7 : kind === 'road' ? 8 : 3;
  const set: ProceduralPBRSet = {
    map: finalizeTexture(albedoC, repeat, true),
    roughnessMap: finalizeTexture(roughC, repeat, false),
    bumpMap: finalizeTexture(bumpC, repeat, false),
  };

  textureCache.set(key, set);
  return set;
}

export function ensureBoxProjectedUVs(geometry: THREE.BufferGeometry): void {
  if (geometry.attributes.uv) return;
  const pos = geometry.attributes.position;
  const norm = geometry.attributes.normal;
  if (!pos || !norm) return;

  const uvs = new Float32Array(pos.count * 2);
  const scale = 0.06;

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
