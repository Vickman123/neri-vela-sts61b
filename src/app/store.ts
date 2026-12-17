import { create } from 'zustand';

export type ViewMode = 'landing' | 'desktop' | 'vr';
export type AssetStatus = 'idle' | 'checking' | 'loading' | 'loaded' | 'missing' | 'error';

export interface SceneMetrics {
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  triangles: number;
  meshes: number;
  textures: number;
  geometries: number;
  loadTimeMs: number;
}

export interface XRControllerSnapshot {
  index: number;
  connected: boolean;
  handedness: XRHandedness | 'unknown';
  buttonsPressed: number[];
  axes: [number, number];
}

interface AppState {
  viewMode: ViewMode;
  assetStatus: AssetStatus;
  loadProgress: number;
  errorMessage: string | null;
  xrSupported: boolean | null;
  xrSessionActive: boolean;
  xrStatusMessage: string;
  pendingXRSession: XRSession | null;
  xrControllers: Record<number, XRControllerSnapshot>;
  sceneMetrics: SceneMetrics | null;
  showMetricsPanel: boolean;
  setViewMode: (mode: ViewMode) => void;
  setAssetStatus: (status: AssetStatus, message?: string | null) => void;
  setLoadProgress: (progress: number) => void;
  setXRSupport: (supported: boolean, message: string) => void;
  setXRSessionActive: (active: boolean) => void;
  setPendingXRSession: (session: XRSession | null) => void;
  updateXRController: (snapshot: XRControllerSnapshot) => void;
  setSceneMetrics: (metrics: SceneMetrics | null) => void;
  toggleMetricsPanel: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  viewMode: 'landing',
  assetStatus: 'idle',
  loadProgress: 0,
  errorMessage: null,
  xrSupported: null,
  xrSessionActive: false,
  xrStatusMessage: 'Verificando compatibilidad WebXR...',
  pendingXRSession: null,
  xrControllers: {},
  sceneMetrics: null,
  showMetricsPanel: true,
  setViewMode: (viewMode) => set({ viewMode }),
  setAssetStatus: (assetStatus, errorMessage = null) => set({ assetStatus, errorMessage }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setXRSupport: (xrSupported, xrStatusMessage) => set({ xrSupported, xrStatusMessage }),
  setXRSessionActive: (xrSessionActive) => set({ xrSessionActive }),
  setPendingXRSession: (pendingXRSession) => set({ pendingXRSession }),
  updateXRController: (snapshot) =>
    set((state) => ({
      xrControllers: {
        ...state.xrControllers,
        [snapshot.index]: snapshot,
      },
    })),
  setSceneMetrics: (sceneMetrics) => set({ sceneMetrics }),
  toggleMetricsPanel: () => set((state) => ({ showMetricsPanel: !state.showMetricsPanel })),
}));
