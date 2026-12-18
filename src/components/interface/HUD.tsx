/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { Activity, ArrowLeft, CheckCircle2, Glasses, Layers, LogOut, Sliders } from 'lucide-react';
import { useAppStore, type ObservationLevelId } from '@/app/store';
import { MISSION_METADATA } from '@/data/missionInfo';
import { OBSERVATION_LEVELS } from '@/systems/interaction/verticalAccess';
import { formatNumber } from '@/utils/formatters';
import { MetricsPanel } from './MetricsPanel';

export interface HUDProps {
  onExitToMenu: () => void;
  onEnterVR: () => void;
  onExitVR: () => void;
  vrError: string | null;
}

export function HUD({ onExitToMenu, onEnterVR, onExitVR, vrError }: HUDProps) {
  const assetStatus = useAppStore((s) => s.assetStatus);
  const sceneMetrics = useAppStore((s) => s.sceneMetrics);
  const xrSupported = useAppStore((s) => s.xrSupported);
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const showMetricsPanel = useAppStore((s) => s.showMetricsPanel);
  const toggleMetricsPanel = useAppStore((s) => s.toggleMetricsPanel);
  const pointerLocked = useAppStore((s) => s.pointerLocked);
  const moveSpeed = useAppStore((s) => s.moveSpeed);
  const setMoveSpeed = useAppStore((s) => s.setMoveSpeed);
  const graphicsProfile = useAppStore((s) => s.graphicsProfile);
  const setGraphicsProfile = useAppStore((s) => s.setGraphicsProfile);
  const observationLevel = useAppStore((s) => s.observationLevel);
  const requestObservationLevel = useAppStore((s) => s.requestObservationLevel);
  const stairPrompt = useAppStore((s) => s.stairPrompt);
  const elevatorFloor = useAppStore((s) => s.elevatorFloor);
  const elevatorTargetFloor = useAppStore((s) => s.elevatorTargetFloor);
  const elevatorMoving = useAppStore((s) => s.elevatorMoving);
  const elevatorDoorsOpen = useAppStore((s) => s.elevatorDoorsOpen);
  const elevatorPhase = useAppStore((s) => s.elevatorPhase);
  const elevatorPanelOpen = useAppStore((s) => s.elevatorPanelOpen);
  const elevatorRiding = useAppStore((s) => s.elevatorRiding);
  const inAtlantisVestibule = useAppStore((s) => s.inAtlantisVestibule);
  const setElevatorState = useAppStore((s) => s.setElevatorState);
  const callElevatorTo = useAppStore((s) => s.callElevatorTo);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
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

        <div className="flex flex-col items-end gap-2.5">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2">
            {assetStatus === 'loaded' && sceneMetrics && (
              <div className="hidden items-center gap-2 rounded-xl border border-emerald-500/30 bg-slate-950/80 px-3 py-2 text-xs text-emerald-300 backdrop-blur-md sm:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  GLB cargado · {formatNumber(sceneMetrics.meshes)} mallas ·{' '}
                  {formatNumber(sceneMetrics.triangles)} triángulos
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                setGraphicsProfile(graphicsProfile === 'desktop' ? 'quest3s' : 'desktop')
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs font-medium text-slate-300 backdrop-blur-md transition hover:bg-slate-900"
            >
              <Sliders className="h-3.5 w-3.5 text-sky-400" />
              Perfil: {graphicsProfile === 'desktop' ? 'Escritorio' : 'Quest 3S'}
            </button>

            <button
              type="button"
              onClick={toggleMetricsPanel}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium backdrop-blur-md transition ${
                showMetricsPanel
                  ? 'border-sky-500/50 bg-sky-500/15 text-sky-300'
                  : 'border-slate-800 bg-slate-950/80 text-slate-300 hover:bg-slate-900'
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Métricas
            </button>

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

            {xrSessionActive && (
              <button
                type="button"
                onClick={onExitVR}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir de VR
              </button>
            )}
          </div>

          <MetricsPanel />
        </div>
      </header>

      <footer className="flex flex-col items-start gap-2.5">
        {inAtlantisVestibule && (
          <div className="pointer-events-auto rounded-lg border border-emerald-400/50 bg-slate-950/90 px-3.5 py-2 text-xs font-semibold tracking-wider text-emerald-300 shadow-lg backdrop-blur-md">
            Acceso de abordaje del Atlantis (STS-61-B) — White Room
          </div>
        )}

        {elevatorPanelOpen && !elevatorMoving && (
          <div
            data-testid="elevator-control-panel"
            className="pointer-events-auto w-72 rounded-xl border border-amber-300/50 bg-slate-950/95 p-3.5 text-xs text-slate-200 shadow-2xl backdrop-blur-md"
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="font-semibold tracking-wider text-amber-300 uppercase">
                Elevador Industrial FSS
              </span>
              <button
                type="button"
                onClick={() =>
                  setElevatorState({ elevatorPanelOpen: false, elevatorPhase: 'PLAYER_DETECTED' })
                }
                className="cursor-pointer rounded bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300 hover:bg-slate-700"
              >
                Cerrar
              </button>
            </div>
            <div className="mb-2.5 grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
              <div>
                Piso actual: <span className="font-bold text-white">{elevatorFloor}</span>
              </div>
              <div>
                Puertas:{' '}
                <span className={elevatorDoorsOpen ? 'text-emerald-400' : 'text-amber-300'}>
                  {elevatorDoorsOpen ? 'Abiertas' : 'Cerradas'}
                </span>
              </div>
              <div className="col-span-2 text-slate-400">
                Estado: <span className="font-mono text-slate-200">{elevatorPhase}</span>
              </div>
            </div>
            <div className="mb-2 flex gap-1.5">
              {(['A', 'B', 'C'] as ObservationLevelId[]).map((fl) => {
                const isCurrent = elevatorFloor === fl;
                return (
                  <button
                    key={fl}
                    type="button"
                    disabled={isCurrent}
                    onClick={() => callElevatorTo(fl)}
                    className={`flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold transition ${
                      isCurrent
                        ? 'cursor-not-allowed bg-amber-300/20 text-amber-300 ring-1 ring-amber-300/50'
                        : 'cursor-pointer bg-slate-800 text-white hover:bg-sky-500 hover:text-slate-950'
                    }`}
                  >
                    Piso {fl}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={elevatorFloor === 'C'}
                onClick={() => callElevatorTo(elevatorFloor === 'A' ? 'B' : 'C')}
                className="flex-1 cursor-pointer rounded bg-slate-800/90 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ▲ Subir
              </button>
              <button
                type="button"
                disabled={elevatorFloor === 'A'}
                onClick={() => callElevatorTo(elevatorFloor === 'C' ? 'B' : 'A')}
                className="flex-1 cursor-pointer rounded bg-slate-800/90 px-2 py-1 text-[11px] font-medium text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ▼ Bajar
              </button>
            </div>
            {!elevatorRiding && (
              <p className="mt-2 text-[10px] text-slate-400">
                Entra a la cabina y selecciona un piso para viajar.
              </p>
            )}
          </div>
        )}

        {(stairPrompt || elevatorMoving) && (
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-lg border border-amber-300/45 bg-slate-950/90 px-3.5 py-2 text-xs font-semibold tracking-wider text-amber-200 shadow-lg backdrop-blur-md">
            <span>
              {elevatorMoving
                ? `Elevador FSS (${elevatorPhase}) · Piso ${elevatorFloor} → ${elevatorTargetFloor}`
                : stairPrompt}
            </span>
          </div>
        )}

        <div className="flex w-full flex-wrap items-end justify-between gap-3">
        <div className="pointer-events-auto flex flex-wrap items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-950/80 px-3.5 py-2 text-xs text-slate-300 backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-sky-400" />
            W A S D: Caminar · Shift: Correr ·{' '}
            {pointerLocked ? 'ESC: Liberar cursor' : 'Clic en escena: Controlar cámara'}
          </span>

          <div className="h-3.5 w-px bg-slate-800" />

          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-400">Nivel:</span>
            {(['A', 'B', 'C'] as ObservationLevelId[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                title={OBSERVATION_LEVELS[lvl].label}
                onClick={() => requestObservationLevel(lvl)}
                className={`cursor-pointer rounded px-2 py-0.5 text-[11px] font-medium transition ${
                  observationLevel === lvl
                    ? 'bg-amber-300 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {OBSERVATION_LEVELS[lvl].shortLabel}
              </button>
            ))}
          </div>

          <div className="h-3.5 w-px bg-slate-800" />

          <div className="flex items-center gap-1">
            <span className="text-[11px] text-slate-400">Vel:</span>
            {[
              { label: '5 m/s', value: 5 },
              { label: '9 m/s', value: 9 },
              { label: '15 m/s', value: 15 },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setMoveSpeed(opt.value)}
                className={`cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium transition ${
                  moveSpeed === opt.value
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {vrError && (
          <div className="rounded-xl border border-rose-500/40 bg-slate-950/85 px-3.5 py-2 text-xs text-rose-300 backdrop-blur-md">
            {vrError}
          </div>
        )}
        </div>
      </footer>
    </div>
  );
}
