/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { create } from 'zustand';
import type { Box2DBounds } from '@/systems/interaction/collisionSystem';

export type ViewMode = 'landing' | 'desktop' | 'vr';
export type AssetStatus = 'idle' | 'checking' | 'loading' | 'loaded' | 'missing' | 'error';
export type CoverSectionId = 'mission' | 'neri-vela' | 'atlantis' | 'lc39a' | 'settings';
export type CloudQuality = 'low' | 'medium' | 'high';
export type GraphicsProfile = 'desktop' | 'quest3s';
export type ObservationLevelId = 'A' | 'B' | 'C';
export type InteriorDeckId = 'MIDDECK' | 'FLIGHT_DECK';
export type InteractionMode = 'UI_INTERACTION' | 'WORLD_EXPLORATION' | 'PAUSED';
export type HatchState = 'CLOSED' | 'OPENING' | 'OPEN' | 'CLOSING';
export type ElevatorPhase =
  | 'CLOSED'
  | 'OPENING'
  | 'OPEN'
  | 'OCCUPIED'
  | 'CLOSING'
  | 'MOVING'
  | 'ARRIVED'
  | 'EXIT';
export type ElevatorSystemState =
  | 'IDLE'
  | 'CALLING'
  | 'DOORS_OPENING'
  | 'DOORS_CLOSING'
  | 'MOVING'
  | 'ARRIVING'
  | 'ERROR';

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
  crtEnabled: boolean;
  crtIntensity: number;
  cloudQuality: CloudQuality;
  activeCoverSection: CoverSectionId | null;
  colliders: Box2DBounds[];
  moveSpeed: number;
  pointerLocked: boolean;
  interactionMode: InteractionMode;
  graphicsProfile: GraphicsProfile;
  observationLevel: ObservationLevelId;
  levelTeleportSeq: number;
  stairPrompt: string | null;
  elevatorY: number;
  elevatorFloor: ObservationLevelId;
  elevatorTargetFloor: ObservationLevelId;
  elevatorDoorsOpen: boolean;
  elevatorDoorFactor: number;
  elevatorRiding: boolean;
  elevatorMoving: boolean;
  elevatorPhase: ElevatorPhase;
  elevatorPanelOpen: boolean;
  boardingDoorOpen: boolean;
  boardingDoorFactor: number;
  hatchState: HatchState;
  boardingPrompt: string | null;
  inAtlantisVestibule: boolean;
  oaaDeployed: boolean;
  oaaDeployFactor: number;
  insideAtlantisInterior: boolean;
  interiorDeck: InteriorDeckId;
  interiorAssetStatus: AssetStatus;
  enterAtlantisSeq: number;
  exitAtlantisSeq: number;
  setViewMode: (mode: ViewMode) => void;
  setAssetStatus: (status: AssetStatus, message?: string | null) => void;
  setLoadProgress: (progress: number) => void;
  setXRSupport: (supported: boolean, message: string) => void;
  setXRSessionActive: (active: boolean) => void;
  setPendingXRSession: (session: XRSession | null) => void;
  updateXRController: (snapshot: XRControllerSnapshot) => void;
  setSceneMetrics: (metrics: SceneMetrics | null) => void;
  toggleMetricsPanel: () => void;
  setCrtEnabled: (enabled: boolean) => void;
  setCrtIntensity: (intensity: number) => void;
  setCloudQuality: (quality: CloudQuality) => void;
  setActiveCoverSection: (section: CoverSectionId | null) => void;
  setColliders: (colliders: Box2DBounds[]) => void;
  setMoveSpeed: (speed: number) => void;
  setPointerLocked: (locked: boolean) => void;
  setInteractionMode: (mode: InteractionMode) => void;
  setGraphicsProfile: (profile: GraphicsProfile) => void;
  requestObservationLevel: (level: ObservationLevelId) => void;
  setStairPrompt: (prompt: string | null) => void;
  callElevatorTo: (floor: ObservationLevelId) => void;
  openElevatorDoors: () => void;
  commandElevatorDirection: (dir: 'up' | 'down') => void;
  setElevatorPhase: (phase: ElevatorPhase) => void;
  setElevatorPanelOpen: (open: boolean) => void;
  setBoardingDoorOpen: (open: boolean) => void;
  setOaaDeployed: (deployed: boolean) => void;
  setOaaDeployFactor: (factor: number) => void;
  setInteriorAssetStatus: (status: AssetStatus) => void;
  setInteriorDeck: (deck: InteriorDeckId) => void;
  enterAtlantisInterior: () => void;
  exitAtlantisInterior: () => void;
  setBoardingState: (patch: {
    boardingDoorOpen?: boolean;
    boardingDoorFactor?: number;
    hatchState?: HatchState;
    boardingPrompt?: string | null;
    inAtlantisVestibule?: boolean;
  }) => void;
  setElevatorState: (patch: {
    elevatorY?: number;
    elevatorFloor?: ObservationLevelId;
    elevatorTargetFloor?: ObservationLevelId;
    elevatorDoorsOpen?: boolean;
    elevatorDoorFactor?: number;
    elevatorRiding?: boolean;
    elevatorMoving?: boolean;
    elevatorPhase?: ElevatorPhase;
    elevatorPanelOpen?: boolean;
  }) => void;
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
  crtEnabled: true,
  crtIntensity: 0.55,
  cloudQuality: 'high',
  activeCoverSection: null,
  colliders: [],
  moveSpeed: 9,
  pointerLocked: false,
  interactionMode: 'UI_INTERACTION',
  graphicsProfile: 'desktop',
  observationLevel: 'A',
  levelTeleportSeq: 0,
  stairPrompt: null,
  elevatorY: 0.8,
  elevatorFloor: 'A',
  elevatorTargetFloor: 'A',
  elevatorDoorsOpen: false,
  elevatorDoorFactor: 0,
  elevatorRiding: false,
  elevatorMoving: false,
  elevatorPhase: 'CLOSED',
  elevatorPanelOpen: false,
  boardingDoorOpen: false,
  boardingDoorFactor: 0,
  hatchState: 'CLOSED',
  boardingPrompt: null,
  inAtlantisVestibule: false,
  oaaDeployed: true,
  oaaDeployFactor: 1,
  insideAtlantisInterior: false,
  interiorDeck: 'MIDDECK',
  interiorAssetStatus: 'idle',
  enterAtlantisSeq: 0,
  exitAtlantisSeq: 0,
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
  setCrtEnabled: (crtEnabled) => set({ crtEnabled }),
  setCrtIntensity: (crtIntensity) => set({ crtIntensity: Math.max(0, Math.min(1, crtIntensity)) }),
  setCloudQuality: (cloudQuality) => set({ cloudQuality }),
  setActiveCoverSection: (activeCoverSection) => set({ activeCoverSection }),
  setColliders: (colliders) => set({ colliders }),
  setMoveSpeed: (moveSpeed) => set({ moveSpeed: Math.max(3, Math.min(20, moveSpeed)) }),
  setPointerLocked: (pointerLocked) =>
    set((s) => ({
      pointerLocked,
      interactionMode: pointerLocked
        ? 'WORLD_EXPLORATION'
        : s.interactionMode === 'PAUSED'
          ? 'PAUSED'
          : 'UI_INTERACTION',
    })),
  setInteractionMode: (interactionMode) => set({ interactionMode }),
  setGraphicsProfile: (graphicsProfile) => set({ graphicsProfile }),
  requestObservationLevel: (observationLevel) =>
    set((s) => ({
      observationLevel,
      elevatorRiding: false,
      levelTeleportSeq: s.levelTeleportSeq + 1,
    })),
  setStairPrompt: (stairPrompt) => set({ stairPrompt }),
  callElevatorTo: (floor) =>
    set((s) => {
      if (s.elevatorMoving) return s;
      if (s.elevatorFloor === floor) {
        if (s.elevatorPhase === 'CLOSED') {
          return { elevatorDoorsOpen: true, elevatorPhase: 'OPENING' };
        }
        return s;
      }
      return {
        elevatorTargetFloor: floor,
        elevatorPanelOpen: false,
        elevatorDoorsOpen: false,
        elevatorMoving: true,
        elevatorPhase: s.elevatorDoorFactor > 0.02 ? 'CLOSING' : 'MOVING',
      };
    }),
  openElevatorDoors: () =>
    set((s) => {
      if (s.elevatorMoving) return s;
      if (s.elevatorPhase === 'CLOSED' || s.elevatorPhase === 'EXIT') {
        return { elevatorDoorsOpen: true, elevatorPhase: 'OPENING' };
      }
      return s;
    }),
  commandElevatorDirection: (dir) =>
    set((s) => {
      if (s.elevatorMoving || !s.elevatorRiding) return s;
      if (s.elevatorPhase !== 'OCCUPIED' && s.elevatorPhase !== 'OPEN' && s.elevatorPhase !== 'EXIT') {
        return s;
      }
      let nextFloor: ObservationLevelId | null = null;
      if (dir === 'up') {
        if (s.elevatorFloor === 'A') nextFloor = 'B';
        else if (s.elevatorFloor === 'B') nextFloor = 'C';
      } else {
        if (s.elevatorFloor === 'C') nextFloor = 'B';
        else if (s.elevatorFloor === 'B') nextFloor = 'A';
      }
      if (!nextFloor) return s;
      return {
        elevatorTargetFloor: nextFloor,
        elevatorDoorsOpen: false,
        elevatorMoving: true,
        elevatorPhase: s.elevatorDoorFactor > 0.02 ? 'CLOSING' : 'MOVING',
      };
    }),
  setElevatorPhase: (elevatorPhase) => set({ elevatorPhase }),
  setElevatorPanelOpen: (elevatorPanelOpen) => set({ elevatorPanelOpen }),
  setBoardingDoorOpen: (boardingDoorOpen) =>
    set({
      boardingDoorOpen,
      hatchState: boardingDoorOpen ? 'OPENING' : 'CLOSING',
    }),
  setOaaDeployed: (oaaDeployed) =>
    set((s) => ({
      oaaDeployed,
      boardingDoorOpen: oaaDeployed ? s.boardingDoorOpen : false,
    })),
  setOaaDeployFactor: (oaaDeployFactor) => set({ oaaDeployFactor }),
  setInteriorAssetStatus: (interiorAssetStatus) => set({ interiorAssetStatus }),
  setInteriorDeck: (interiorDeck) => set({ interiorDeck }),
  enterAtlantisInterior: () =>
    set((s) => ({
      insideAtlantisInterior: true,
      interiorDeck: 'MIDDECK',
      enterAtlantisSeq: s.enterAtlantisSeq + 1,
    })),
  exitAtlantisInterior: () =>
    set((s) => ({
      insideAtlantisInterior: false,
      interiorDeck: 'MIDDECK',
      exitAtlantisSeq: s.exitAtlantisSeq + 1,
    })),
  setBoardingState: (patch) => set(patch),
  setElevatorState: (patch) => set(patch),
}));
