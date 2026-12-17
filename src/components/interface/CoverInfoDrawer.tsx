/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { Glasses, Monitor, Rocket, SlidersHorizontal, X } from 'lucide-react';
import { useAppStore, type CloudQuality, type CoverSectionId } from '@/app/store';
import { MISSION_METADATA } from '@/data/missionInfo';

export interface CoverInfoDrawerProps {
  section: CoverSectionId | null;
  onClose: () => void;
  onStartDesktop: () => void;
  onStartVR: () => void;
}

const SECTION_COPY: Record<
  Exclude<CoverSectionId, 'settings'>,
  { title: string; subtitle: string; body: string; pendingNote: string }
> = {
  mission: {
    title: 'La Misión — STS-61-B',
    subtitle: '26 de noviembre de 1985 · Complejo de Lanzamiento LC-39A / MLP-2',
    body: MISSION_METADATA.summary,
    pendingNote:
      'Sección informativa en preparación: la cronología detallada y los hitos interactivos de la misión se integrarán en la siguiente fase.',
  },
  'neri-vela': {
    title: 'Dr. Rodolfo Neri Vela',
    subtitle: 'Especialista de Carga · Primer astronauta mexicano en el espacio',
    body: 'El Dr. Rodolfo Neri Vela participó como Especialista de Carga en la misión STS-61-B de la NASA en noviembre de 1985 a bordo del transbordador espacial Atlantis.',
    pendingNote:
      'Sección biográfica en preparación: el contenido histórico extendido y material audiovisual se incorporarán en la siguiente etapa.',
  },
  atlantis: {
    title: 'Transbordador Espacial Atlantis (OV-104)',
    subtitle: 'Segundo vuelo orbital · Configuración histórica de noviembre de 1985',
    body: 'El orbitador Atlantis (OV-104) realizó su segundo vuelo en la misión STS-61-B acoplado al Tanque Externo (ET) y a dos cohetes aceleradores sólidos (SRB).',
    pendingNote:
      'Sección técnica en preparación: la exploración guiada por hotspots del orbitador y sus subsistemas se habilitará en la siguiente fase.',
  },
  lc39a: {
    title: 'Complejo de Lanzamiento LC-39A',
    subtitle: 'Kennedy Space Center, Florida · Plataforma Móvil MLP-2',
    body: 'La misión despegó desde la plataforma LC-39A sobre la Mobile Launcher Platform MLP-2, integrada con la Fixed Service Structure (FSS) y la Rotating Service Structure (RSS).',
    pendingNote:
      'Sección arquitectónica en preparación: el recorrido interactivo por las estructuras del complejo se agregará en la siguiente fase.',
  },
};

export function CoverInfoDrawer({
  section,
  onClose,
  onStartDesktop,
  onStartVR,
}: CoverInfoDrawerProps) {
  const crtEnabled = useAppStore((s) => s.crtEnabled);
  const crtIntensity = useAppStore((s) => s.crtIntensity);
  const cloudQuality = useAppStore((s) => s.cloudQuality);
  const xrSupported = useAppStore((s) => s.xrSupported);
  const xrStatusMessage = useAppStore((s) => s.xrStatusMessage);
  const setCrtEnabled = useAppStore((s) => s.setCrtEnabled);
  const setCrtIntensity = useAppStore((s) => s.setCrtIntensity);
  const setCloudQuality = useAppStore((s) => s.setCloudQuality);

  if (!section) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={section === 'settings' ? 'Configuración' : SECTION_COPY[section].title}
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#040914]/75 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-amber-200/25 bg-[#081226]/95 p-6 text-slate-100 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar panel"
          className="absolute top-4 right-4 cursor-pointer rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {section === 'settings' ? (
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
              <SlidersHorizontal className="h-4 w-4 text-amber-300" />
              <h2 className="text-lg font-semibold text-white">Configuración</h2>
            </div>

            <div className="space-y-4 text-sm">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-100">Efecto CRT de portada</p>
                  <p className="text-xs text-slate-400">Scanlines, viñeta y ruido analógico sutil</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCrtEnabled(!crtEnabled)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    crtEnabled
                      ? 'bg-amber-300 text-slate-950'
                      : 'border border-slate-700 bg-slate-800 text-slate-300'
                  }`}
                >
                  {crtEnabled ? 'Activado' : 'Desactivado'}
                </button>
              </div>

              <label className="block rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-200">Intensidad CRT</span>
                  <span className="font-mono text-amber-300">{Math.round(crtIntensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  disabled={!crtEnabled}
                  value={crtIntensity}
                  onChange={(e) => setCrtIntensity(Number(e.target.value))}
                  className="w-full accent-amber-300 disabled:opacity-40"
                />
              </label>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                <p className="mb-2 text-xs font-medium text-slate-200">
                  Calidad de nubes atmosféricas (escena 3D)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['low', 'medium', 'high'] as CloudQuality[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setCloudQuality(q)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition ${
                        cloudQuality === q
                          ? 'bg-sky-500 text-slate-950'
                          : 'border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {q === 'low' ? 'Baja' : q === 'medium' ? 'Media' : 'Alta'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3 text-xs">
                <p className="font-medium text-slate-200">Estado WebXR</p>
                <p className="mt-1 text-slate-400">{xrStatusMessage}</p>
                {xrSupported && (
                  <button
                    type="button"
                    onClick={onStartVR}
                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
                  >
                    <Glasses className="h-3.5 w-3.5" />
                    Entrar en VR (Meta Quest)
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3 pr-8">
              <p className="text-[11px] font-semibold tracking-wider text-amber-300 uppercase">
                {SECTION_COPY[section].subtitle}
              </p>
              <h2 className="mt-1 text-xl font-semibold text-white">
                {SECTION_COPY[section].title}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-300">{SECTION_COPY[section].body}</p>

            <div className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
              {SECTION_COPY[section].pendingNote}
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-xl border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Volver a portada
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartDesktop();
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-amber-300 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-200"
              >
                <Rocket className="h-3.5 w-3.5" />
                Explorar escenario 3D
                <Monitor className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
