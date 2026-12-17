/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAppStore } from '@/app/store';
import { CRTOverlay } from './CRTOverlay';
import { CoverBackdrop } from './CoverBackdrop';
import { CoverMenu } from './CoverMenu';
import { CoverInfoDrawer } from './CoverInfoDrawer';

export interface StartScreenProps {
  onStartDesktop: () => void;
  onStartVR: () => void;
}

export function StartScreen({ onStartDesktop, onStartVR }: StartScreenProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const patchRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const menuWrapRef = useRef<HTMLDivElement>(null);
  const shuttleRef = useRef<HTMLDivElement>(null);
  const creditsRef = useRef<HTMLElement>(null);

  const [interactive, setInteractive] = useState(false);

  const activeCoverSection = useAppStore((s) => s.activeCoverSection);
  const setActiveCoverSection = useAppStore((s) => s.setActiveCoverSection);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setInteractive(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => setInteractive(true),
      });

      // 1. Encendido CRT
      tl.fromTo(
        rootRef.current,
        { opacity: 0, scaleY: 0.02 },
        { opacity: 1, scaleY: 1, duration: 0.34, ease: 'power3.out' }
      )
        // 2. Aparición del fondo espacial
        .fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: 'power2.out' },
          '-=0.1'
        )
        // 3. Revelado del retrato y transbordador
        .fromTo(
          [portraitRef.current, shuttleRef.current],
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out', stagger: 0.08 },
          '-=0.22'
        )
        // 4. Entrada del parche
        .fromTo(
          patchRef.current,
          { opacity: 0, scale: 0.88 },
          { opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(1.4)' },
          '-=0.3'
        )
        // 5. Aparición del título tipográfico
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.36, ease: 'power2.out' },
          '-=0.2'
        )
        // 6. Entrada secuencial del menú
        .fromTo(
          '.cover-menu-item',
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', stagger: 0.055 },
          '-=0.15'
        )
        // 7. Créditos discretos
        .fromTo(
          creditsRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.3 },
          '-=0.1'
        );
    }, rootRef);

    return () => {
      ctx.revert();
    };
  }, []);

  // Parallax sutil del retrato en escritorio (sin re-renderizados React)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const container = rootRef.current;
    const portrait = portraitRef.current;
    if (prefersReducedMotion || !container || !portrait) return;

    const quickX = gsap.quickTo(portrait, 'x', { duration: 0.6, ease: 'power2.out' });
    const quickY = gsap.quickTo(portrait, 'y', { duration: 0.6, ease: 'power2.out' });

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      quickX(nx * 10);
      quickY(ny * 6);
    };

    container.addEventListener('pointermove', onPointerMove);
    return () => {
      container.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const handleStartMission = () => {
    setInteractive(false);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !rootRef.current) {
      onStartDesktop();
      return;
    }

    gsap.to(rootRef.current, {
      opacity: 0,
      scaleY: 0.04,
      duration: 0.38,
      ease: 'power2.in',
      onComplete: onStartDesktop,
    });
  };

  return (
    <main className="relative h-dvh w-screen overflow-x-hidden overflow-y-auto bg-[#040914] text-[#f4e7c8] select-none md:overflow-hidden">
      <div
        ref={rootRef}
        className="relative flex min-h-full w-full flex-col justify-between px-4 py-5 sm:px-8 sm:py-6"
      >
        <div ref={backdropRef} className="pointer-events-none absolute inset-0">
          <CoverBackdrop />
        </div>

        {/* Capa B: Retrato independiente de Rodolfo Neri Vela (+40% presencia visual) */}
        <div
          ref={portraitRef}
          className="pointer-events-none relative z-[2] mx-auto mt-2 w-64 sm:w-72 md:absolute md:-bottom-3 md:-left-[1%] md:mt-0 md:w-[42vw] md:max-w-[590px]"
        >
          <img
            src="/images/layers/neri-vela-portrait.png"
            alt="Dr. Rodolfo Neri Vela, Especialista de Carga STS-61-B"
            className="h-auto w-full object-contain drop-shadow-[0_14px_34px_rgba(0,0,0,0.7)]"
            style={{
              maskImage: 'linear-gradient(to right, black 78%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to right, black 78%, transparent 100%)',
            }}
            draggable={false}
          />
        </div>

        {/* Capa D: Atlantis y torre LC-39A independientes (+40% presencia visual + resplandor cálido) */}
        <div
          ref={shuttleRef}
          className="pointer-events-none relative z-[2] hidden md:absolute md:-right-[1%] md:bottom-[4%] md:block md:w-[37vw] md:max-w-[515px]"
        >
          {/* Resplandor cálido detrás del Atlantis */}
          <div
            aria-hidden="true"
            className="absolute inset-x-[12%] bottom-[8%] top-[18%] rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.26)_0%,_rgba(234,88,12,0.12)_48%,_transparent_74%)] blur-2xl"
          />
          <div
            aria-hidden="true"
            className="cover-steam-plume absolute bottom-[8%] left-[18%] h-32 w-44 rounded-full bg-[radial-gradient(circle,_rgba(255,244,224,0.5)_0%,_transparent_70%)] blur-lg"
          />
          <img
            src="/images/layers/atlantis-launch-pad.png"
            alt="Transbordador espacial Atlantis en plataforma de lanzamiento LC-39A"
            className="relative h-auto w-full object-contain drop-shadow-[0_12px_32px_rgba(0,0,0,0.7)]"
            style={{
              maskImage: 'linear-gradient(to left, black 82%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to left, black 82%, transparent 100%)',
            }}
            draggable={false}
          />
        </div>

        {/* Columna Central: Parche oficial, Títulos tipográficos y Menú HTML/CSS */}
        <section className="relative z-10 mx-auto my-auto flex w-full max-w-xl flex-col items-center justify-center py-4 text-center">
          {/* Ligera iluminación ambiental detrás del título y menú */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-[18%] bottom-[12%] -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,_rgba(56,189,248,0.12)_0%,_rgba(15,36,71,0.08)_50%,_transparent_75%)] blur-xl"
          />
          {/* Capa C: Parche oficial STS-61-B */}
          <div ref={patchRef} className="cover-patch-glow mb-3 w-28 sm:w-36 md:w-40">
            <img
              src="/images/sts61b-patch.png"
              alt="Parche oficial de la misión NASA STS-61-B"
              className="h-auto w-full object-contain"
              draggable={false}
            />
          </div>

          {/* Capa E: Identidad y títulos tipográficos reales */}
          <div ref={titleRef} className="mb-5 flex flex-col items-center">
            <h1 className="text-3xl font-black tracking-[0.06em] text-[#f5ead4] italic drop-shadow-[0_3px_10px_rgba(0,0,0,0.75)] sm:text-5xl">
              NERI VELA
            </h1>

            <div className="mt-1 flex items-center gap-3">
              <div className="flex flex-col gap-[3px]" aria-hidden="true">
                <span className="h-[3px] w-10 bg-[#c84b31] sm:w-14" />
                <span className="h-[3px] w-10 bg-[#e09f3e] sm:w-14" />
                <span className="h-[3px] w-10 bg-[#457b9d] sm:w-14" />
              </div>
              <span className="text-lg font-extrabold tracking-[0.14em] text-[#f5ead4] italic sm:text-2xl">
                STS-61-B
              </span>
              <div className="flex flex-col gap-[3px]" aria-hidden="true">
                <span className="h-[3px] w-10 bg-[#c84b31] sm:w-14" />
                <span className="h-[3px] w-10 bg-[#e09f3e] sm:w-14" />
                <span className="h-[3px] w-10 bg-[#457b9d] sm:w-14" />
              </div>
            </div>

            <p className="mt-2 text-[11px] font-semibold tracking-[0.38em] text-[#e7d4a8] uppercase sm:text-xs">
              MISIÓN ESPACIAL
            </p>
            <p className="mt-1 text-[10px] font-medium tracking-[0.3em] text-[#c9d6e8]/85 uppercase">
              • NOVIEMBRE 1985 •
            </p>
          </div>

          <div ref={menuWrapRef}>
            <CoverMenu
              interactive={interactive && !activeCoverSection}
              onStartMission={handleStartMission}
              onOpenSection={setActiveCoverSection}
            />
          </div>
        </section>

        {/* Homenaje y Créditos centrados */}
        <footer
          ref={creditsRef}
          className="relative z-10 mx-auto mt-3 flex w-full max-w-2xl flex-col items-center justify-center gap-1 border-t border-amber-100/10 pt-2.5 text-center text-[10px] leading-relaxed text-slate-200/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)] sm:text-[11px]"
        >
          <p>
            Una experiencia inmersiva en homenaje a la misión espacial del Dr. Rodolfo Neri Vela y a
            la histórica misión STS-61-B de noviembre de 1985.
          </p>
          <p className="font-semibold tracking-wider text-[#e7d4a8] uppercase">
            CONCEPCIÓN Y DESARROLLO — Víctor Manuel Carreño Garavito
          </p>
          <p className="text-[10px] text-slate-400">
            Proyecto independiente de divulgación y aprendizaje inmersivo.
          </p>
        </footer>

        <CRTOverlay />
      </div>

      <CoverInfoDrawer
        section={activeCoverSection}
        onClose={() => setActiveCoverSection(null)}
        onStartDesktop={handleStartMission}
        onStartVR={onStartVR}
      />
    </main>
  );
}
