/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { AlertTriangle, FileBox, Loader2 } from 'lucide-react';
import { useAppStore } from '@/app/store';
import { MISSION_METADATA } from '@/data/missionInfo';

export function LoadingOverlay() {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const loadProgress = useAppStore((s) => s.loadProgress);
  const errorMessage = useAppStore((s) => s.errorMessage);

  if (assetStatus === 'idle' || assetStatus === 'loaded') {
    return null;
  }

  if (assetStatus === 'checking' || assetStatus === 'loading') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center bg-[#070b14]/65 backdrop-blur-xs">
        <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/90 p-6 text-center shadow-2xl">
          <Loader2 className="h-7 w-7 animate-spin text-sky-400" />
          <p className="text-sm font-medium tracking-wide text-slate-100">
            {assetStatus === 'checking'
              ? 'Verificando activo 3D del complejo LC-39A...'
              : `Cargando modelo Atlantis v17 (${loadProgress}%)`}
          </p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-sky-500 transition-all duration-200"
              style={{ width: `${assetStatus === 'checking' ? 20 : loadProgress}%` }}
            />
          </div>
          <p className="font-mono text-xs text-slate-400">{MISSION_METADATA.modelPath}</p>
        </div>
      </div>
    );
  }

  if (assetStatus === 'missing') {
    return (
      <div className="pointer-events-none fixed bottom-20 left-1/2 z-20 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2">
        <div className="pointer-events-auto flex items-start gap-3.5 rounded-xl border border-amber-500/35 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-md">
          <FileBox className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div className="space-y-1 text-left">
            <h2 className="text-sm font-semibold text-amber-200">
              Modelo GLB pendiente de incorporación
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">
              {errorMessage ??
                `No se encontró ${MISSION_METADATA.modelPath}. La escena Three.js y WebXR está lista para recibir el archivo exportado desde Blender sin sustituirlo por geometría ficticia.`}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-20 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2">
      <div className="pointer-events-auto flex items-start gap-3.5 rounded-xl border border-rose-500/40 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-md">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
        <div className="space-y-1 text-left">
          <h2 className="text-sm font-semibold text-rose-200">Error al cargar el modelo GLB</h2>
          <p className="text-xs leading-relaxed text-slate-300">{errorMessage}</p>
        </div>
      </div>
    </div>
  );
}
