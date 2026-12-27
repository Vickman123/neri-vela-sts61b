/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
export interface MissionFact {
  label: string;
  value: string;
}

export const MISSION_METADATA = {
  title: 'NERI VELA — STS-61-B',
  subtitle: 'Transbordador Espacial Atlantis (OV-104) · Complejo de Lanzamiento LC-39A',
  summary:
    'Reconstrucción histórica de la misión STS-61-B de la NASA (noviembre de 1985), segundo vuelo del orbitador Atlantis y misión en la que el Dr. Rodolfo Neri Vela se convirtió en el primer astronauta mexicano en viajar al espacio.',
  modelPath: `${import.meta.env.BASE_URL}models/neri_vela_sts61b_v26_test.glb`,
  facts: [
    { label: 'Misión', value: 'STS-61-B (Atlantis OV-104)' },
    { label: 'Lanzamiento', value: '26 de noviembre de 1985 · LC-39A / MLP-2' },
    { label: 'Especialista de Carga', value: 'Dr. Rodolfo Neri Vela (México)' },
    { label: 'Objetivo WebXR', value: 'Meta Quest 3S (72–90 FPS)' },
  ] satisfies MissionFact[],
} as const;
