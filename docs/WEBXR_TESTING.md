# Guía de Pruebas y Validación — Escritorio y Meta Quest 3S

## 1. Pruebas realizadas (Integración GLB v17 en Three.js)

- **Compilación TypeScript y Vite (`npm run typecheck && npm run build`):** Aprobadas sin errores (`0` errores de tipos, bundle generado en `dist/`).
- **Carga real del modelo (`/models/neri_vela_sts61b_v17_final_test.glb`):** Verificado en navegador (`http://localhost:5173/`) con indicador en HUD: `GLB cargado · 100 mallas · 91,268 triángulos`, sin errores de consola.
- **Materiales, IBL y transparencia:**
  - `RoomEnvironment` + `PMREMGenerator` aplicado a `scene.environment` para reflejos metálicos realistas en `Mat_Steel` (FSS, RSS, MLP-2 y TSM).
  - Decals (`NASA` Worm en ala y ambos SRB, `Atlantis`, `USA`, banderas y `MLP-2`) renderizados con recorte limpio (`alphaMode: MASK`, `alphaCutoff: 0.45`), sin recuadros opacos.
  - Normalización preventiva de `texCoord: -1` a canal UV `0` en tiempo de carga sin modificar el `.glb`.
- **Terreno, escala y orientación:**
  - Eliminación de z-fighting ocultando el plano/grilla de respaldo cuando `Terrain_Mesh` del GLB está cargado.
  - Encuadre inicial de cámara ajustado a vista tres cuartos frontal (`[-72, 46, 92]`).

## 2. Pruebas pendientes

- **Sesión inmersiva en Meta Quest 3S:** Verificar `navigator.xr.isSessionSupported('immersive-vr')` directamente en Meta Quest Browser, entrada a VR y renderizado estereoscópico.
- **Medición de rendimiento en hardware autónomo:** Medir FPS reales (objetivo mínimo `72 FPS`, ideal `90 FPS`) mediante *OVR Metrics Tool* / *Meta Quest Developer Hub*.
- **Controladores WebXR en hardware real:** Validar rayos de controladores y eventos `select` con mandos Touch Plus de Quest 3S.
