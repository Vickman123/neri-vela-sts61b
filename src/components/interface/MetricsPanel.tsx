/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { Activity } from 'lucide-react';
import { useAppStore } from '@/app/store';
import { formatNumber } from '@/utils/formatters';

export function MetricsPanel() {
  const sceneMetrics = useAppStore((s) => s.sceneMetrics);
  const showMetricsPanel = useAppStore((s) => s.showMetricsPanel);
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const graphicsProfile = useAppStore((s) => s.graphicsProfile);
  const xrControllers = useAppStore((s) => s.xrControllers);
  const isQuestMode = xrSessionActive || graphicsProfile === 'quest3s';

  if (!showMetricsPanel || !sceneMetrics) {
    return null;
  }

  const controllerList = Object.values(xrControllers);

  return (
    <aside
      aria-label="Panel de métricas de rendimiento"
      className="pointer-events-auto w-64 rounded-xl border border-slate-800/90 bg-slate-950/85 p-3.5 text-xs text-slate-200 shadow-xl backdrop-blur-md"
    >
      <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="inline-flex items-center gap-1.5 font-semibold tracking-wide text-sky-300 uppercase">
          <Activity className="h-3.5 w-3.5" />
          Rendimiento {isQuestMode ? '(Quest 3S)' : '(Escritorio)'}
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[11px]">
        <dt className="text-slate-400">FPS reales</dt>
        <dd className="text-right font-semibold text-emerald-300">
          {sceneMetrics.fps > 0 ? `${sceneMetrics.fps} FPS` : '—'}
        </dd>

        <dt className="text-slate-400">Frame time</dt>
        <dd className="text-right text-slate-100">
          {sceneMetrics.frameTimeMs > 0 ? `${sceneMetrics.frameTimeMs} ms` : '—'}
        </dd>

        <dt className="text-slate-400">Draw calls</dt>
        <dd className="text-right text-slate-100">{formatNumber(sceneMetrics.drawCalls)}</dd>

        <dt className="text-slate-400">Triángulos</dt>
        <dd className="text-right text-slate-100">{formatNumber(sceneMetrics.triangles)}</dd>

        <dt className="text-slate-400">Texturas GPU</dt>
        <dd className="text-right text-slate-100">{sceneMetrics.textures}</dd>

        <dt className="text-slate-400">Geometrías</dt>
        <dd className="text-right text-slate-100">{sceneMetrics.geometries}</dd>

        <dt className="text-slate-400">Carga GLB</dt>
        <dd className="text-right text-sky-300">{sceneMetrics.loadTimeMs} ms</dd>
      </dl>

      {xrSessionActive && (
        <div className="mt-2.5 border-t border-slate-800 pt-2 text-[11px]">
          <p className="mb-1 font-semibold text-slate-300">Controladores WebXR</p>
          {controllerList.length === 0 ? (
            <p className="text-slate-500">Sin mandos detectados</p>
          ) : (
            <ul className="space-y-1 font-mono text-[10px] text-slate-400">
              {controllerList.map((c) => (
                <li key={c.index}>
                  #{c.index} ({c.handedness}): {c.connected ? 'ON' : 'OFF'} · ej:[{c.axes[0]},{' '}
                  {c.axes[1]}]
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </aside>
  );
}
