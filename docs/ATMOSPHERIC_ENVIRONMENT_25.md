# PROMPT 25 — Entorno Atmosférico KSC: Cielo y Nubes

**Fecha:** 2026-12-17  
**Estado:** Validado en Three.js / escritorio (sin modificar `neri_vela_sts61b_v17_final_test.glb`)

---

## 1. Archivos creados y modificados

- `src/experience/environment/environmentConfig.ts` — Parámetros configurables (`skyIntensity`, `skyZenithColor`, `skyMidColor`, `skyHorizonColor`, `cloudDensity`, `cloudHeight`, `cloudSpread`, `cloudSpeed`, `quality`).
- `src/experience/environment/AtmosphericSky.tsx` — Domo atmosférico procedural (`ShaderMaterial`, `THREE.BackSide`, `depthWrite: false`) con gradiente vertical suave, brillo solar discreto, `scene.background` y `scene.fog` sincronizados al horizonte.
- `src/experience/environment/CumulusClouds.tsx` — Nubes Cumulus dispersas mediante `InstancedMesh` con textura procedural `256×256` generada en memoria y desactivables/reducibles por nivel de calidad (`low` / `medium` / `high`).
- `src/experience/environment/PadEnvironment.tsx` — Integración de cielo y nubes manteniendo el ocultamiento del suelo de respaldo cuando `Terrain_Mesh` está cargado.
- `src/core/lighting/PadLighting.tsx` — Ajuste de `HemisphereLight` (`#cce3ff` / `#6b7565`, `0.9`), `AmbientLight` (`0.32`) y `DirectionalLight` (`1.95`) coherentes con un día despejado en Florida.

---

## 2. Comparativa de rendimiento (Antes vs. Después)

| Métrica | Antes (Prompt 24) | Después (Prompt 25) | Impacto |
| :--- | :--- | :--- | :--- |
| Mallas base reportadas | 100 | 100 | 0 |
| Triángulos totales | 91,268 | 91,268 (GLB) + ~1,072 (domo + plano instanciado) | Mínimo (+1.1%) |
| Draw calls añadidos | — | +2 (1 domo `AtmosphericSky` + 1 `InstancedMesh` de nubes) | +2 draw calls |
| Texturas en memoria (`gl.info.memory.textures`) | 8 | 9 | +1 (`CanvasTexture` 256×256) |
| Errores de consola | 0 | 0 | 0 |

> **Nota Meta Quest 3S:** No se declaran FPS en visor autónomo hasta ejecutar pruebas físicas en el dispositivo. Para hardware de menor rendimiento, `DEFAULT_ENVIRONMENT_CONFIG.quality = 'low'` o `cloudDensity = 0` desactiva las nubes por completo.
