/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
/**
 * Base para gestión futura de audio espacial y locuciones de misión.
 * No carga activos externos todavía en esta fase de inicialización.
 */
class AudioManager {
  private context: AudioContext | null = null;
  private muted = false;

  public init(): void {
    if (typeof window === 'undefined' || this.context) return;
    const AudioCtx = window.AudioContext;
    if (AudioCtx) {
      this.context = new AudioCtx();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public dispose(): void {
    if (this.context && this.context.state !== 'closed') {
      void this.context.close();
      this.context = null;
    }
  }
}

export const audioManager = new AudioManager();
