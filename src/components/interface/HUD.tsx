import { ArrowLeft, CheckCircle2, Glasses, Layers } from 'lucide-react';
import { useAppStore } from '@/app/store';
import { MISSION_METADATA } from '@/data/missionInfo';
import { formatNumber } from '@/utils/formatters';

export interface HUDProps {
  onExitToMenu: () => void;
  onEnterVR: () => void;
  vrError: string | null;
}

export function HUD({ onExitToMenu, onEnterVR, vrError }: HUDProps) {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const sceneMetrics = useAppStore((s) => s.sceneMetrics);
  const xrSupported = useAppStore((s) => s.xrSupported);
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-slate-800/90 bg-slate-950/80 px-3.5 py-2 backdrop-blur-md">
          <button
            type="button"
            onClick={onExitToMenu}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Inicio
          </button>
          <div className="h-4 w-px bg-slate-800" />
          <span className="text-xs font-semibold tracking-wider text-slate-100 uppercase">
            {MISSION_METADATA.title}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          {assetStatus === 'loaded' && sceneMetrics && (
            <div className="hidden items-center gap-2 rounded-xl border border-emerald-500/30 bg-slate-950/80 px-3 py-2 text-xs text-emerald-300 backdrop-blur-md sm:inline-flex">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                GLB cargado · {formatNumber(sceneMetrics.meshes)} mallas ·{' '}
                {formatNumber(sceneMetrics.triangles)} triángulos · {sceneMetrics.textures} texturas ·{' '}
                {sceneMetrics.loadTimeMs} ms
              </span>
            </div>
          )}

          {xrSupported && !xrSessionActive && (
            <button
              type="button"
              onClick={onEnterVR}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              <Glasses className="h-3.5 w-3.5" />
              Entrar en VR
            </button>
          )}
        </div>
      </header>

      <footer className="flex flex-wrap items-end justify-between gap-3">
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/75 px-3.5 py-2 text-xs text-slate-400 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-sky-400" />
            Escritorio: Arrastrar para orbitar · Rueda para zoom · Clic derecho para desplazar
          </span>
        </div>

        {vrError && (
          <div className="rounded-xl border border-rose-500/40 bg-slate-950/85 px-3.5 py-2 text-xs text-rose-300 backdrop-blur-md">
            {vrError}
          </div>
        )}
      </footer>
    </div>
  );
}
