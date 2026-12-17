import { create } from 'zustand';

export type ViewMode = 'landing' | 'desktop' | 'vr';
export type AssetStatus = 'idle' | 'checking' | 'loading' | 'loaded' | 'missing' | 'error';

export interface SceneMetrics {
  drawCalls: number;
  triangles: number;
  meshes: number;
  textures: number;
  loadTimeMs: number;
}

interface AppState {
  viewMode: ViewMode;
  assetStatus: AssetStatus;
  loadProgress: number;
  errorMessage: string | null;
  xrSupported: boolean | null;
  xrSessionActive: boolean;
  xrStatusMessage: string;
  sceneMetrics: SceneMetrics | null;
  setViewMode: (mode: ViewMode) => void;
  setAssetStatus: (status: AssetStatus, message?: string | null) => void;
  setLoadProgress: (progress: number) => void;
  setXRSupport: (supported: boolean, message: string) => void;
  setXRSessionActive: (active: boolean) => void;
  setSceneMetrics: (metrics: SceneMetrics | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  viewMode: 'landing',
  assetStatus: 'idle',
  loadProgress: 0,
  errorMessage: null,
  xrSupported: null,
  xrSessionActive: false,
  xrStatusMessage: 'Verificando compatibilidad WebXR...',
  sceneMetrics: null,
  setViewMode: (viewMode) => set({ viewMode }),
  setAssetStatus: (assetStatus, errorMessage = null) => set({ assetStatus, errorMessage }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setXRSupport: (xrSupported, xrStatusMessage) => set({ xrSupported, xrStatusMessage }),
  setXRSessionActive: (xrSessionActive) => set({ xrSessionActive }),
  setSceneMetrics: (sceneMetrics) => set({ sceneMetrics }),
}));
