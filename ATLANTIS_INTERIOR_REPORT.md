# REPORTE FINAL — PROYECTO NERI VELA: ATLANTIS INTERIOR (STS-61-B)

**Autoría:** Hecho por Víctor Manuel Carreño Garavito  
**Archivo Blender independiente:** `neri_vela_atlantis_interior_v01.blend` (escena `ATLANTIS_INTERIOR`, escala `1:1` métrica)  
**GLB exportado:** `public/models/atlantis_interior_v01.glb` (`122 KB` / `125,196 bytes`)  
**Archivo exterior preservado:** `neri_vela_sts61b_v24_working.blend` (y `v25`) sin modificaciones.

---

## 1. Colecciones y Estructura (`neri_vela_atlantis_interior_v01.blend`)

- **`CREW_MODULE`:** `ATLANTIS_INTERIOR_ANCHOR` `(0.00, -4.70, 41.92)` y `ATLANTIS_INTERIOR_SPAWN` `(-1.45, -4.70, 41.92)`.
- **`MIDDECK`:** Piso principal (`Z_bl = 41.88–41.92 m`), paredes presurizadas, abertura de escotilla de babor con marco y anillo, techo dividido alrededor de la abertura intercubierta (`0.70 × 0.70 m`) y escalera vertical de 8 peldaños.
- **`FLIGHT_DECK`:** Cubierta superior (`Z_bl = 44.40 m`), paredes laterales y posterior, 6 parabrisas frontales, 2 ventanas superiores y 2 posteriores hacia la bodega de carga.
- **`AIRLOCK`:** Esclusa cilíndrica interna configuración STS-61-B 1985 (`Ø 1.60 m × 2.11 m`), marco y escotilla tipo `D` (`1.02 × 0.91 m`).
- **`EQUIPMENT` & `CONTROL_PANELS`:** Armarios modulares del Middeck, galley y panel, asientos del Middeck, asientos CDR/PLT con sticks RHC, consola frontal de 1985 con **3 CRT monocromáticos**, pedestal central, panel superior y estación posterior RMS.
- **`LIGHTING` & `INTERACTIVE_OBJECTS`:** Tiras de iluminación de cabina, escotilla del Airlock y controles.

---

## 2. Integración Three.js / WebXR

- **Carga bajo demanda:** [AtlantisInteriorLoader.tsx](file:///Users/vickcarg/.gemini/antigravity/scratch/neri-vela-sts61b-web/src/experience/atlantis/AtlantisInteriorLoader.tsx) carga `/models/atlantis_interior_v01.glb` únicamente cuando se abre la escotilla o se solicita ingresar, oculta selectivamente las superficies exteriores opacas del Atlantis durante la exploración interior y las restaura al salir.
- **Estado, colisiones y controles:** [store.ts](file:///Users/vickcarg/.gemini/antigravity/scratch/neri-vela-sts61b-web/src/app/store.ts), [collisionSystem.ts](file:///Users/vickcarg/.gemini/antigravity/scratch/neri-vela-sts61b-web/src/systems/interaction/collisionSystem.ts), [FirstPersonControls.tsx](file:///Users/vickcarg/.gemini/antigravity/scratch/neri-vela-sts61b-web/src/core/camera/FirstPersonControls.tsx) y [HUD.tsx](file:///Users/vickcarg/.gemini/antigravity/scratch/neri-vela-sts61b-web/src/components/interface/HUD.tsx):
  - Botón **`INGRESAR AL ATLANTIS`** en el White Room tras abrir la escotilla → spawn en `ATLANTIS_INTERIOR_SPAWN`.
  - Navegación con colisiones independientes en **Middeck** (`41.92 m`) y **Flight Deck** (`44.44 m`), ascenso/descenso por escalera (`[F]` o botón HUD).
  - Punto de salida **`SALIR AL EXTERIOR`** (`[E]` o botón HUD) con regreso limpio al White Room sin perder el estado de la experiencia.

---

## 3. Validación

- `npm run typecheck` (`tsc --noEmit`): **PASS** (`0` errores).
- `npm run build` (`vite build`): **PASS** (`0` errores, `511 ms`).
- **Pruebas en navegador real (`http://localhost:5173/`):** **PASS** (`0` errores de consola JS):
  1. Cruce `Nivel C` → `STS61B_Access_Bypass_Deck` → `FSS_Orbiter_Access_Arm` → `[E] ABRIR ESCOTILLA`: **PASS**.
  2. Carga bajo demanda de `atlantis_interior_v01.glb` (`HTTP 200`, `125,196 bytes`) y aparición de `INGRESAR AL ATLANTIS`: **PASS**.
  3. Ingreso al **Middeck & Airlock** (`step_73_shot_1_middeck_live.png`): **PASS**.
  4. Ascenso al **Flight Deck (1985)** (`step_86_shot_1_flightdeck_live.png`): **PASS**.
  5. Regreso limpio mediante **`SALIR AL EXTERIOR`** al White Room sin pérdida de estado: **PASS**.
