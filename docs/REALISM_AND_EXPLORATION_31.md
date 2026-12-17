# PROMPT 31 — Realismo Visual y Exploración Avanzada (STS-61-B)

**Fecha:** 2026-12-17  
**Modelo:** `public/models/neri_vela_sts61b_v17_final_test.glb` (sin modificar geometría ni archivo `.glb`)

---

## 1. Materiales PBR Procedurales (`pbrTextureGenerator.ts` + `glbLoader.ts`)

Para eliminar acabados planos sin modificar el `.glb`, se generan en memoria mapas PBR tileables (`map` sRGB, `roughnessMap` y `bumpMap` lineal) y UVs cúbicos ligeros únicamente para mallas sin `TEXCOORD_0`:
- **Concreto (`Mat_Concrete`):** Juntas de expansión, agregado industrial, manchas ambientales discretas y variación de rugosidad.
- **Acero (`Mat_Steel`, `Mat_Steel_Red`, `Mat_Infrastructure`):** Vetas metálicas, líneas de paneles y desgaste sutil.
- **Tanque Externo (`Mat_ExternalTank`, `Mat_ET_Intertank`):** Micro-grano de espuma aislante SOFI.
- **SRB (`Mat_SRB_White`):** Acabado pintado con uniones sutiles.
- **Terreno y Vialidades (`Mat_Terrain`, `Mat_Road_Crawlerway`):** Pastizal costero de Florida y grava compactada.

---

## 2. Iluminación, Sombras y Postprocesamiento

- **Sombras reales:** `castShadow` y `receiveShadow` habilitados en mallas no-decal del GLB; mapa de sombras `2048×2048` (`PCFSoftShadowMap`) en perfil Escritorio.
- **Iluminación solar:** `DirectionalLight` (`[95, 115, 85]`, `2.35`, `#fff5e4`), `HemisphereLight` (`#cfe4ff` / `#5d6659`, `0.78`), `AmbientLight` (`0.22`) e IBL `RoomEnvironment` (`0.72`).
- **Postprocesamiento (`PostProcessingEffects.tsx`):** `EffectComposer` + `RenderPass` + `UnrealBloomPass` muy sutil (`threshold: 0.92`, `strength: 0.12`) + `OutputPass` (`ACESFilmicToneMapping`), activo **únicamente** en perfil Escritorio.

---

## 3. Exploración Vertical (3 Niveles) y Perfiles Gráficos

- **Nivel A · Terreno y Plataforma (`Y = 0.8 m`):** Recorrido perimetral en torno a MLP-2, Flame Trench y esferas criogénicas.
- **Nivel B · Cubierta MLP-2 (`Y = 11.6 m`):** Observación cercana de Tail Service Masts, motores SSME y Hold-Down Posts con colisiones de cubierta y del conjunto Shuttle.
- **Nivel C · Torre FSS (`Y = 42.0 m`):** Nivel superior frente a la cabina del Atlantis y Crew Access Arm.
- **Perfiles (`Escritorio` vs. `Quest 3S`):** El perfil `Quest 3S` (activado automáticamente en `xrSessionActive` o manualmente desde el HUD) desactiva postprocesamiento, desactiva sombras direccionales y reduce la densidad de nubes para priorizar `72–90 FPS` estables.
- **Pendientes en hardware físico:** Medición real de FPS y pruebas de teletransporte vertical directamente en **Meta Quest 3S**.
