/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { BookOpen, Play, RadioTower, Rocket, Settings, UserRound } from 'lucide-react';
import type { CoverSectionId } from '@/app/store';

export interface CoverMenuProps {
  interactive: boolean;
  onStartMission: () => void;
  onOpenSection: (section: CoverSectionId) => void;
}

interface MenuItemDef {
  id: 'start' | CoverSectionId;
  label: string;
  icon: ReactNode;
  primary?: boolean;
}

const MENU_ITEMS: MenuItemDef[] = [
  {
    id: 'start',
    label: 'INICIAR MISIÓN',
    icon: <Play className="h-3.5 w-3.5 fill-current" />,
    primary: true,
  },
  {
    id: 'mission',
    label: 'LA MISIÓN',
    icon: <BookOpen className="h-3.5 w-3.5" />,
  },
  {
    id: 'neri-vela',
    label: 'NERI VELA',
    icon: <UserRound className="h-3.5 w-3.5" />,
  },
  {
    id: 'atlantis',
    label: 'EL ATLANTIS',
    icon: <Rocket className="h-3.5 w-3.5" />,
  },
  {
    id: 'lc39a',
    label: 'LC-39A',
    icon: <RadioTower className="h-3.5 w-3.5" />,
  },
  {
    id: 'settings',
    label: 'CONFIGURACIÓN',
    icon: <Settings className="h-3.5 w-3.5" />,
  },
];

/**
 * Menú HTML + CSS reconstruido con ancho, altura, espaciado, bordes crema/dorados
 * y alineación central estrictamente uniformes.
 */
export function CoverMenu({ interactive, onStartMission, onOpenSection }: CoverMenuProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      buttonRefs.current[(index + 1) % MENU_ITEMS.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      buttonRefs.current[(index - 1 + MENU_ITEMS.length) % MENU_ITEMS.length]?.focus();
    }
  };

  return (
    <nav
      aria-label="Menú principal NERI VELA STS-61-B"
      className={`flex w-64 flex-col items-center gap-2 sm:w-72 ${
        interactive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {MENU_ITEMS.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => {
            buttonRefs.current[idx] = el;
          }}
          type="button"
          tabIndex={interactive ? 0 : -1}
          onClick={() => {
            if (!interactive) return;
            if (item.id === 'start') {
              onStartMission();
            } else {
              onOpenSection(item.id);
            }
          }}
          onKeyDown={(e) => handleKeyDown(idx, e)}
          className={`cover-menu-item flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border px-5 text-xs font-semibold tracking-[0.16em] uppercase transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
            item.primary
              ? 'border-[#f4e7c8] bg-[#f4e7c8] text-[#081326] shadow-[0_0_20px_rgba(244,231,200,0.28)] hover:bg-[#fff3d6] hover:shadow-[0_0_26px_rgba(244,231,200,0.45)]'
              : 'border-[#e7d4a8]/60 bg-[#071329]/78 text-[#f4e7c8] hover:border-[#f4e7c8] hover:bg-[#0e2144]/90 hover:text-white'
          }`}
        >
          <span className="flex w-4 shrink-0 items-center justify-center">{item.icon}</span>
          <span className="text-center">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
