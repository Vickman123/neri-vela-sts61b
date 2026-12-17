# PROMPT 36 — Plan de Reconstrucción Arquitectónica Controlada v18

**Modo:** Planificación, inspección y preparación (sin modificaciones ejecutadas todavía).  
**Línea base preservada:** Commit `55be57c` (`main`), rama `backup/pre-prompt35-audit`, tag `v0.35-audit-baseline`.  
**Copia de trabajo Blender creada:** `neri_vela_sts61b/neri_vela_sts61b_v18_working.blend` (sin modificar `neri_vela_sts61b_v17.blend` ni `neri_vela_sts61b_v17_final_test.glb`).

---

## 1. Hallazgos de la inspección directa en Blender (`v18_working.blend`)

- `Pad_Concrete_Apron`: `(-65, -55, 0.0)` a `(65, 55, 0.8)` (en Blender Z-up).
- `MLP_Deck_West / East / North / South`: `(-20.5, -24.0, 4.4)` a `(20.5, 24.0, 11.6)`.
- `MLP_Safety_Railings`: `(-20.4, -24.05, 11.6)` a `(20.4, 24.05, 12.74)` — perímetro continuo sin vano de desembarco.
- `FlameTrench_Wall_W`: `(-16.0, -34.0, 0.8)` a `(-10.0, 34.0, 4.4)` — bloquea el flanco suroeste donde se había colocado la escalera en Prompt 34.
- `FSS_Elevator_And_Decks`: `(-29.7, 2.3, 4.4)` a `(-18.3, 13.7, 75.0)` — núcleo sólido cerrado sin hueco ni puertas modeladas.
- `FSS_Concrete_Foundation`: `(-32.5, 0.0, 0.8)` a `(-16.0, 16.0, 4.4)` — cimiento sólido en la base de la torre.

---

## 2. Propuesta por etapas para autorización

1. **Etapa A (Blender `v18`):**
   - Abrir un vano real en `MLP_Safety_Railings` en el desembarco de la nueva escalera (flanco oeste despejado o este despejado).
   - Modelar la torre de escaleras industrial con zancas, peldaños, descanso y pasamanos anclada al apron sin tocar `FlameTrench_Wall_W`.
   - Según la alternativa elegida para el elevador (**A: núcleo con vanos reales** o **B: elevador industrial exterior adosado al flanco este de la FSS**), preparar las aberturas o anclajes en `v18` y exportar `neri_vela_sts61b_v18.glb`.
2. **Etapa B (Three.js + WebXR):**
   - Actualizar `verticalAccess.ts`, `collisionSystem.ts`, `FirstPersonControls.tsx` y `FSSIndustrialElevator.tsx` con la máquina de estados de 9 etapas y los 6 capítulos narrativos sin romper `Quest 3S`.
