import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAppStore } from '@/app/store';
import { CRTOverlay } from './CRTOverlay';
import { CoverHotspots } from './CoverHotspots';
import { CoverInfoDrawer } from './CoverInfoDrawer';

export interface StartScreenProps {
  onStartDesktop: () => void;
  onStartVR: () => void;
}

export function StartScreen({ onStartDesktop, onStartVR }: StartScreenProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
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

      // 1. Encendido de pantalla
      tl.fromTo(
        stageRef.current,
        { opacity: 0, scaleY: 0.02 },
        { opacity: 1, scaleY: 1, duration: 0.35, ease: 'power3.out' }
      )
        // 2. Aparición progresiva de la portada
        .fromTo(
          coverRef.current,
          { opacity: 0, scale: 1.02 },
          { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' },
          '-=0.1'
        )
        // 3. Revelado del título y menú mediante máscara de opacidad
        .fromTo(
          maskRef.current,
          { opacity: 1 },
          { opacity: 0, duration: 0.35, ease: 'power2.inOut' },
          '-=0.25'
        );
    }, stageRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleStartMission = () => {
    setInteractive(false);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !stageRef.current) {
      onStartDesktop();
      return;
    }

    gsap.to(stageRef.current, {
      opacity: 0,
      scale: 1.025,
      duration: 0.42,
      ease: 'power2.inOut',
      onComplete: onStartDesktop,
    });
  };

  return (
    <main className="relative flex h-dvh w-screen items-center justify-center overflow-hidden bg-[#060d1c] select-none">
      <div
        ref={stageRef}
        className="relative aspect-video w-full max-w-[min(100vw,calc(100dvh*16/9))] overflow-hidden shadow-2xl"
      >
        <div ref={coverRef} className="relative h-full w-full">
          <img
            src="/images/neri-vela-sts61b-cover.png"
            alt="Portada oficial NERI VELA — STS-61-B Misión Espacial Noviembre 1985"
            className="h-full w-full object-contain"
            draggable={false}
          />
          <div
            ref={maskRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#060d1c]"
          />
          <CoverHotspots
            interactive={interactive && !activeCoverSection}
            onStartMission={handleStartMission}
            onOpenSection={setActiveCoverSection}
          />
        </div>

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
