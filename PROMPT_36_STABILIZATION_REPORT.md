# INFORME FINAL — PROMPT 36: EXPERIENCE STABILIZATION & INTERACTION AUDIT

**Proyecto:** NERI VELA — STS-61-B | Atlantis OV-104  
**Rama de trabajo:** `stabilization/prompt36` (respaldo previo en `backup/pre-prompt36` / `57d5a39`)  
**Autoría:** Hecho por Víctor Manuel Carreño Garavito

---

## 1. Diagnóstico y Causas Raíz

1. **Controles y Pointer Lock:** Faltaba separación explícita de estados (`UI_INTERACTION` / `WORLD_EXPLORATION` / `PAUSED`); botones HTML retenían el foco tras hacer clic (`Space`/`Enter`) y `Escape` o `blur` de ventana no limpiaban siempre las teclas activas.
2. **Transición física de escotilla:** La escotilla `STS61B_Hatch_*` se abría y cerraba correctamente, pero requería clic en botón para entrar en lugar de permitir además el paso físico continuo al cruzar el umbral abierto (`lx >= 1.12`).
3. **Estado de elevador y duplicidad en HUD:** Se mapeó `ElevatorSystemState` (`IDLE`, `CALLING`, `DOORS_OPENING`, `DOORS_CLOSING`, `MOVING`, `ARRIVING`, `ERROR`) visible en el indicador contextual, y se detectó/eliminó un botón duplicado `[R] OAA: Desplegado` en `HUD.tsx` (conteo reducido de `2` a `1`).

---

## 2. Archivos Modificados y Preservados

- **Modificados:**
  - `src/app/store.ts` (`InteractionMode`, `HatchState`, `ElevatorSystemState`)
  - `src/core/camera/FirstPersonControls.tsx` (`clearKeys` en `Escape`/`blur`, filtro de foco UI, entrada/salida física continua por el umbral)
  - `src/systems/interaction/collisionSystem.ts` (`mapElevatorPhaseToSystemState`, `isPastAtlantisThreshold`, `isExitingInteriorThreshold`, `isAtInterdeckLadder` ampliado)
  - `src/experience/launch-complex/V18ElevatorController.tsx` (sincronización de `hatchState`)
  - `src/components/interface/HUD.tsx` (eliminación de botón `[R] OAA` duplicado, `blur()` en botones, indicador de modo e info de estado de elevador/escotilla)
- **Preservados intactos:** Todos los archivos Blender (`.blend`), todos los `.glb` (`v17`–`v26` y `atlantis_interior_v01.glb`), geometría exterior e interior del Atlantis.

---

## 3. Resultados de Pruebas de Aceptación (`http://localhost:5173/`)

- `npm run typecheck` (`tsc --noEmit`): **PASS** (`0` errores)
- `npm run build` (`vite build`): **PASS** (`0` errores, `629 ms`)
- **CASO 1** (Controles, PointerLock, botones UI, sin duplicados `[R] OAA == 1`): **PASS** (`0` errores de consola JS)
- **CASO 2 y 3** (Pasarelas, apertura de escotilla y cruce físico continuo al Middeck sin usar botón): **PASS** (`step_43_shot_1.png`)
- **CASO 4** (Salida y bloqueo físico contra escotilla cerrada): **PASS**
- **CASO 5 y 6** (Llamada al elevador desde Nivel B, apertura de puertas, viaje `B → C` por panel físico): **PASS** (`step_193_shot_1_caso6_elevator_c.png`)
- **CASO 7** (Transición Middeck → Flight Deck 1985): **PASS** (`step_209_shot_1_caso7_flight_deck.png`)

**Pendientes:** Ninguno bloqueante (en el log de red aparece únicamente el `HEAD` inicial abortado por el navegador antes del `GET` exitoso de `neri_vela_sts61b_v26_test.glb`).
