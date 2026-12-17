# PROMPT 35 — Auditoría Arquitectónica y de Experiencia (NERI VELA — STS-61-B)

**Estado:** Solo análisis (sin modificaciones de geometría ni implementación de accesos nuevos).  
**Commit de referencia:** `55be57c`  
**Rama de respaldo:** `backup/pre-prompt35-audit`  
**Tag de referencia:** `v0.35-audit-baseline`

---

## 1. Respaldo y preservación

- **Git status:** Limpio (`working tree clean`) sobre `main` en `55be57c`.
- **Rama y tag creados:** `backup/pre-prompt35-audit` y `v0.35-audit-baseline` apuntando a `55be57c`.
- **Archivos preservados intactos:** Proyecto Blender (`neri_vela_sts61b/neri_vela_sts61b_v17.blend`), GLB (`public/models/neri_vela_sts61b_v17_final_test.glb`) y texturas en `public/images/`.
- **Capturas de referencia de los 3 niveles (estado actual):**
  - Nivel A (`step_181_shot_1.png`)
  - Nivel B (`step_173_shot_1.png` / `step_195_shot_1.png`)
  - Nivel C (`final_step_197.png`)

---

## 2. Hallazgos críticos de la auditoría

### A. Escaleras actuales (`MLPServiceStairTower.tsx`)
1. **Intersección con `FlameTrench_Wall_W`:** La torre de escaleras actual ocupa `X: [-14.2, -7.8]`, `Z: [23.5, 35.2]`. Sin embargo, `FlameTrench_Wall_W` en el GLB ocupa `X: [-16.0, -10.0]`, `Y: [0.8, 4.4]`, `Z: [-34.0, +34.0]`. Por ello, el Tramo 1 y las columnas oeste atraviesan el muro occidental de la trinchera de flamas.
2. **Desconexión visual de peldaños y pasamanos:** Aunque se añadieron zancas (`stringers`) y columnas, el extremo superior de Tramo 2 (`Z = 23.5`) queda justo al ras de `MLP_Safety_Railings` (`Z = 24.05`), sin abertura real en el barandal de la plataforma MLP-2.
3. **Solución arquitectónica propuesta (antes de implementar):**
   - Retirar `MLPServiceStairTower.tsx` de `X: [-14.2, -7.8]`.
   - Reubicar la torre de escaleras de acceso `A ↔ B` en el **flanco oeste libre del apron** (`X: [-25.5, -20.5]`, `Z: [1.5, 13.5]`) o **flanco este libre** (`X: [+20.5, +26.5]`, `Z: [-6.0, +10.0]`), donde `Pad_Concrete_Apron` (`Y = 0.8 m`) está completamente despejado de `FlameTrench_Wall` y de los pedestales (`Z = ±20`), conectando limpiamente al borde de `MLP_Deck` (`Y = 11.6 m`).

### B. Elevador industrial (`FSSIndustrialElevator.tsx`)
1. **Hueco sólido en GLB (`FSS_Elevator_And_Decks`):** La malla `FSS_Elevator_And_Decks` (`X: [-29.7, -18.3]`, `Z: [-13.7, -2.3]`, `Y: [4.4, 75.0]`) es un volumen cerrado sin puerta ni hueco interior modelado en Blender. Al colocar la cabina en `X = -23.8`, la cabina quedaba **oculta dentro de la geometría sólida**, por lo que el usuario veía un muro gris al acercarse.
2. **Máquina de estados incompleta:** No existía la secuencia `IDLE → APPROACH → INTERACTION → ENTERING → DOORS_CLOSING → MOVING → ARRIVING → DOORS_OPENING → EXITING`; pulsar `Piso C` desde fuera enviaba la cabina vacía, y al pulsar `E` en el mismo piso donde estaba la cabina no ocurría ninguna transición.
3. **Base del elevador en Nivel A:** `FSS_Concrete_Foundation` llega hasta `Y = 4.4 m` (`Z: [-16, 0]`), por lo que la cabina no puede bajar hasta `Y = 0.8 m` en `X = -23.8` sin atravesar el cimiento sólido.

### C. Movilidad y colisiones (`FirstPersonControls.tsx`, `collisionSystem.ts`)
1. **Apron rectangular vs cuadrado:** `collisionSystem.ts` usaba `apronHalfSize = 60` cuadrado, pero el GLB real mide `X: [-65, +65]`, `Z: [-55, +55]`.
2. **Barandales de MLP-2 y Nivel C:** En Nivel C (`Y = 42.0 m`), el usuario aparece en `[-15.5, 42.0, 2.0]` mirando el `FSS_Orbiter_Access_Arm` (`Y: 41.6..44.4`), pero la plataforma `Y = 42.0` añadida en código no coincidía con la malla `FSS_Elevator_And_Decks` del GLB.

---

## 3. Propuesta de reconstrucción por fases

### Elementos que deben retirarse o corregirse
- **Retirar / reubicar:** `MLPServiceStairTower.tsx` (actualmente sobre `FlameTrench_Wall_W`).
- **Reemplazar:** `FSSIndustrialElevator.tsx` (cabina oculta dentro de volumen sólido) por un **elevador panorámico/industrial adosado al exterior de la torre FSS** o por una **apertura real del hueco en Blender**.

### Elementos que necesitan reconstrucción en Blender (opcional si se aprueba modificar v17 → v18)
1. Abrir un vano real en `MLP_Safety_Railings` para el desembarco de la escalera de acceso a MLP-2.
2. Abrir vanos reales en `FSS_Elevator_And_Decks` (en `Y = 11.6 m` y `Y = 42.0 m`) si se desea que el elevador viaje por dentro del núcleo existente, o dejar `v17` intacto y montar el elevador industrial adosado al flanco este de la FSS (`X = -17.5..-14.5`) con acceso directo a la pasarela y al `FSS_Orbiter_Access_Arm`.

### Lista de archivos del proyecto WebXR que deberán modificarse en la siguiente fase
- `src/systems/interaction/collisionSystem.ts` (corregir bounds reales del apron `[-65..65, -55..55]`, nueva zona de escaleras sin intersección con Flame Trench y colisiones exactas de plataforma).
- `src/systems/interaction/verticalAccess.ts` (alinear coordenadas de Nivel A, B y C con los desembarcos reales).
- `src/systems/interaction/elevatorStateMachine.ts` *(nuevo)* — máquina de estados de 9 etapas.
- `src/experience/launch-complex/MLPServiceStairTower.tsx` — reubicación en flanco despejado.
- `src/experience/launch-complex/FSSIndustrialElevator.tsx` — cabina visible con puertas corredizas, panel interior/exterior y máquina de estados física.
- `src/core/camera/FirstPersonControls.tsx` y `src/components/interface/HUD.tsx` — integración limpia de `ENTERING / EXITING` y panel de destino.
