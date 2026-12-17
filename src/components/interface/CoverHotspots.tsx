/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useRef, type KeyboardEvent } from 'react';
import type { CoverSectionId } from '@/app/store';

export interface CoverHotspotsProps {
  interactive: boolean;
  onStartMission: () => void;
  onOpenSection: (section: CoverSectionId) => void;
}

interface HotspotDef {
  id: 'start' | CoverSectionId;
  label: string;
  top: string;
  left: string;
  width: string;
  height: string;
  isPrimary?: boolean;
}

/**
 * Coordenadas porcentuales medidas directamente sobre public/images/neri-vela-sts61b-cover.png (1024x576, 16:9).
 * No dibuja botones duplicados: superpone únicamente áreas interactivas transparentes y accesibles.
 */
const HOTSPOTS: HotspotDef[] = [
  {
    id: 'start',
    label: 'Iniciar misión — Entrar al escenario 3D del Atlantis STS-61-B',
    top: '59.7%',
    left: '39.0%',
    width: '22.0%',
    height: '6.4%',
    isPrimary: true,
  },
  {
    id: 'mission',
    label: 'La Misión — Información sobre STS-61-B',
    top: '66.8%',
    left: '39.5%',
    width: '21.0%',
    height: '4.8%',
  },
  {
    id: 'neri-vela',
    label: 'Neri Vela — Información sobre el Dr. Rodolfo Neri Vela',
    top: '72.3%',
    left: '39.5%',
    width: '21.0%',
    height: '4.8%',
  },
  {
    id: 'atlantis',
    label: 'El Atlantis — Información sobre el transbordador espacial OV-104',
    top: '77.7%',
    left: '39.5%',
    width: '21.0%',
    height: '4.8%',
  },
  {
    id: 'lc39a',
    label: 'LC-39A — Información sobre el complejo de lanzamiento',
    top: '83.2%',
    left: '39.5%',
    width: '21.0%',
    height: '4.8%',
  },
  {
    id: 'settings',
    label: 'Configuración — Opciones de CRT, calidad y WebXR',
    top: '88.7%',
    left: '39.5%',
    width: '21.0%',
    height: '4.8%',
  },
];

export function CoverHotspots({
  interactive,
  onStartMission,
  onOpenSection,
}: CoverHotspotsProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (index + 1) % HOTSPOTS.length;
      buttonRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (index - 1 + HOTSPOTS.length) % HOTSPOTS.length;
      buttonRefs.current[prev]?.focus();
    }
  };

  return (
    <nav
      aria-label="Menú principal de portada NERI VELA STS-61-B"
      className={`absolute inset-0 z-10 ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      {HOTSPOTS.map((spot, idx) => (
        <button
          key={spot.id}
          ref={(el) => {
            buttonRefs.current[idx] = el;
          }}
          type="button"
          tabIndex={interactive ? 0 : -1}
          aria-label={spot.label}
          onClick={() => {
            if (!interactive) return;
            if (spot.id === 'start') {
              onStartMission();
            } else {
              onOpenSection(spot.id);
            }
          }}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          style={{
            top: spot.top,
            left: spot.left,
            width: spot.width,
            height: spot.height,
          }}
          className="absolute cursor-pointer rounded-full bg-transparent transition-colors duration-150 hover:bg-amber-200/12 hover:ring-1 hover:ring-amber-200/60 focus:outline-none focus-visible:bg-amber-200/15 focus-visible:ring-2 focus-visible:ring-amber-300"
        />
      ))}
    </nav>
  );
}
