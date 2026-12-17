import { Glasses, Monitor, Rocket, ShieldCheck } from 'lucide-react';
import { useAppStore } from '@/app/store';
import { MISSION_METADATA } from '@/data/missionInfo';

export interface StartScreenProps {
  onStartDesktop: () => void;
  onStartVR: () => void;
}

export function StartScreen({ onStartDesktop, onStartVR }: StartScreenProps) {
  const xrSupported = useAppStore((s) => s.xrSupported);
  const xrStatusMessage = useAppStore((s) => s.xrStatusMessage);

  return (
    <main className="relative flex min-h-full w-full items-center justify-center overflow-y-auto bg-[#070b14] px-4 py-10 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.14),_transparent_55%)]"
      />

      <section className="relative z-10 w-full max-w-3xl rounded-2xl border border-slate-800/90 bg-slate-950/85 p-6 shadow-2xl backdrop-blur-md sm:p-10">
        <header className="space-y-3 border-b border-slate-800/80 pb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium tracking-wider text-sky-300 uppercase">
            <Rocket className="h-3.5 w-3.5" />
            Centro de Interpretación Espacial · WebXR
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-4xl">
            {MISSION_METADATA.title}
          </h1>
          <p className="text-sm font-medium text-sky-300/90">{MISSION_METADATA.subtitle}</p>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
            {MISSION_METADATA.summary}
          </p>
        </header>

        <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {MISSION_METADATA.facts.map((fact) => (
            <div
              key={fact.label}
              className="rounded-lg border border-slate-800/80 bg-slate-900/55 px-4 py-3"
            >
              <dt className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                {fact.label}
              </dt>
              <dd className="mt-0.5 text-sm font-medium text-slate-100">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 rounded-lg border border-slate-800 bg-slate-900/40 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-slate-300">
            <ShieldCheck
              className={`h-4 w-4 shrink-0 ${
                xrSupported ? 'text-emerald-400' : 'text-slate-400'
              }`}
            />
            <span>{xrStatusMessage}</span>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onStartDesktop}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-sky-500 px-5 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            <Monitor className="h-4 w-4" />
            Iniciar experiencia (Escritorio)
          </button>

          <button
            type="button"
            onClick={onStartVR}
            disabled={!xrSupported}
            title={xrStatusMessage}
            className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3.5 text-sm font-semibold text-slate-100 transition hover:border-sky-500/60 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Glasses className="h-4 w-4" />
            {xrSupported ? 'Entrar en VR (Meta Quest)' : 'VR no disponible en este dispositivo'}
          </button>
        </div>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-4 text-xs text-slate-500">
          <span>Activo esperado: {MISSION_METADATA.modelPath}</span>
          <span>Three.js · React · TypeScript · WebXR</span>
        </footer>
      </section>
    </main>
  );
}
