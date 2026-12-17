/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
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

/**
 * Solicita una sesión immersive-vr dentro del gesto de usuario.
 */
export async function requestVRSession(): Promise<XRSession> {
  if (!navigator.xr) {
    throw new Error('WebXR Device API no disponible.');
  }

  return navigator.xr.requestSession('immersive-vr', {
    requiredFeatures: ['local-floor'],
    optionalFeatures: ['bounded-floor', 'hand-tracking'],
  });
}

/**
 * Vincula la sesión WebXR al WebGLRenderer configurando local-floor y foveation (Quest 3S).
 */
export async function attachVRSessionToRenderer(
  gl: THREE.WebGLRenderer,
  session: XRSession
): Promise<void> {
  gl.xr.enabled = true;
  gl.xr.setReferenceSpaceType('local-floor');
  if (typeof gl.xr.setFoveation === 'function') {
    gl.xr.setFoveation(1);
  }
  await gl.xr.setSession(session);
}

export async function enterVRSession(gl: THREE.WebGLRenderer): Promise<XRSession> {
  const session = await requestVRSession();
  await attachVRSessionToRenderer(gl, session);
  return session;
}

export async function exitVRSession(gl: THREE.WebGLRenderer): Promise<void> {
  const session = gl.xr.getSession();
  if (session) {
    await session.end();
  }
}
