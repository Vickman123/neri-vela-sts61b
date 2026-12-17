# PROMPT 32 — Refinamiento Visual Cinematográfico y Exploración Física (STS-61-B)

**Fecha:** 2026-12-17  
**Proyecto:** NERI VELA — STS-61-B (`Vickman123/neri-vela-sts61b`)

---

## 1. Refinamiento del Terreno y Materiales Industriales (`pbrTextureGenerator.ts`)

- Mapas procedurales multi-escala elevados a **`512×512`** con ruido en 4 octavas para evitar repetición evidente:
  - **Concreto (`Mat_Concrete`):** Juntas de expansión de losas, manchas ambientales discretas y variación de rugosidad (`roughnessMap` + `bumpMap`).
  - **Vialidades (`Mat_Road_Crawlerway`):** Grava compactada y huellas sutiles de rodamiento de vehículos de transporte.
  - **Acero (`Mat_Steel`, `Mat_Steel_Red`, `Mat_Infrastructure`):** Vetas industriales, uniones de paneles y desgaste controlado.
  - **Tanque Externo / SRB / Terreno:** Micro-grano SOFI, acabado pintado SRB y pastizal costero de Florida.

---

## 2. Iluminación Cinematográfica y Corrección de Sobreexposición

- **Balance lumínico (`PadLighting.tsx`, `rendererConfig.ts`):**
  - `DirectionalLight`: reducida de `2.35` a **`1.65`** (`#fff6ea`, `[95, 115, 85]`, sombras `2048×2048`).
  - `HemisphereLight`: **`0.62`** (`#cfe4ff` / `#596155`), `AmbientLight`: **`0.18`**, IBL `RoomEnvironment`: **`0.45`**.
  - `toneMappingExposure`: **`0.88`** (`ACESFilmicToneMapping`).
- **Bloom (`PostProcessingEffects.tsx`):** `threshold: 1.35`, `strength: 0.03`, `radius: 0.25`, eliminando halos blancos sobre la torre RSS y las alas del Atlantis.

---

## 3. Corrección de Métricas `renderer.info` (`PostProcessingEffects.tsx`, `SceneRoot.tsx`)

- **Causa detectada:** `EffectComposer` ejecutaba `UnrealBloomPass` y `OutputPass` después de `RenderPass`; con `gl.info.autoReset = true`, `renderer.info.render` se reiniciaba antes del quad final mostrando `1 draw call / 1 triángulo`.
- **Solución implementada:** `gl.info.autoReset = false` cuando el composer está activo, `gl.info.reset()` al inicio del frame y un `StatsCapturePass` inmediatamente después de `RenderPass` para leer los **draw calls** y **triángulos reales** de la escena 3D (`100` draw calls, `91,268` triángulos). En el perfil `Quest 3S` (sin composer) se lee `gl.info.render` directamente.

---

## 4. Exploración Física y Niveles (`collisionSystem.ts`, `verticalAccess.ts`)

- Se mantiene la selección directa de **Nivel A · Terreno**, **Nivel B · MLP-2** y **Nivel C · Torre FSS** en el HUD.
- Se habilitó el corredor de ascenso físico por la rampa/escalera existente **`MLP_Access_Stairs_And_Bridge`** (`x: [-14, -7]`, `z: [21.5, 33.5]`) con interpolación continua de altura entre `Y = 0.8 m` y `Y = 11.6 m` y transición automática entre Nivel A y Nivel B.
- **Pendientes en hardware físico:** Validación de FPS (`72–90 FPS`) y teletransporte físico directamente en **Meta Quest 3S**.
