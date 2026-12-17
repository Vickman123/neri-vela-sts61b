import * as THREE from 'three';

export interface WebXRSupportResult {
  supported: boolean;
  reason: string;
}

/**
 * Consulta la WebXR Device API real del navegador.
 * Nunca simula compatibilidad cuando el dispositivo o navegador no soportan immersive-vr.
 */
export async function checkWebXRSupport(): Promise<WebXRSupportResult> {
  if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
    return {
      supported: false,
      reason: 'WebXR Device API no disponible en este navegador o dispositivo.',
    };
  }

  try {
    const supported = await navigator.xr.isSessionSupported('immersive-vr');
    return supported
      ? {
          supported: true,
          reason: 'Dispositivo compatible con WebXR (immersive-vr).',
        }
      : {
          supported: false,
          reason: 'El navegador detectó WebXR, pero no hay visor immersive-vr disponible.',
        };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al consultar WebXR';
    return {
      supported: false,
      reason: `No se pudo verificar WebXR: ${msg}`,
    };
  }
}

export async function enterVRSession(gl: THREE.WebGLRenderer): Promise<XRSession> {
  if (!navigator.xr) {
    throw new Error('WebXR Device API no disponible.');
  }

  const session = await navigator.xr.requestSession('immersive-vr', {
    optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
  });

  gl.xr.enabled = true;
  await gl.xr.setSession(session);
  return session;
}
