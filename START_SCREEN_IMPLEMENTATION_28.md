# PROMPT 28 — Implementación de la Portada Oficial NERI VELA STS-61-B

**Fecha:** 2026-12-17  
**Recurso gráfico principal:** `public/images/neri-vela-sts61b-cover.png` (`1024×576`, relación `16:9`, sin modificar)

---

## 1. Auditoría previa y componentes reutilizados

Antes de implementar la portada se auditó el proyecto existente y se reutilizaron sin duplicar:
- `src/app/App.tsx`: mantiene `useWebXRSupport()`, el estado `viewMode` (`'landing' | 'desktop' | 'vr'`) y el montaje diferido de `ExperienceViewport` (evitando cargar el GLB antes de pulsar **INICIAR MISIÓN**).
- `src/components/experience/ExperienceViewport.tsx` y `src/core/scene/SceneRoot.tsx`: conservan una única instancia de la escena Three.js, el cargador GLB, iluminación, cielo/nubes, HUD, panel de métricas y ciclo WebXR.
- `src/xr/session/webxrSupport.ts`: conserva la detección real de `immersive-vr` y la solicitud de sesión WebXR desde gesto de usuario.

---

## 2. Resumen de archivos modificados y creados

- **Creados:**
  - `src/styles/crt.css` — Capa CSS independiente (`pointer-events: none`) con scanlines, ruido analógico, flicker sutil, viñeta, barrido de interferencia y aberración cromática mínima, con soporte para `--crt-intensity` y `@media (prefers-reduced-motion: reduce)`.
  - `src/components/interface/CRTOverlay.tsx` — Componente de capa CRT conectado al store global.
  - `src/components/interface/CoverHotspots.tsx` — 6 botones `<button>` HTML transparentes y accesibles (`aria-label`, `Tab`, `ArrowUp`/`ArrowDown`, `:focus-visible`) posicionados en porcentajes sobre la imagen `16:9` sin duplicar botones dibujados.
  - `src/components/interface/CoverInfoDrawer.tsx` — Panel modal para **LA MISIÓN**, **NERI VELA**, **EL ATLANTIS**, **LC-39A** (identificados como contenido histórico extendido en preparación, sin inventar datos) y **CONFIGURACIÓN** (control real de CRT, intensidad, calidad de nubes 3D y estado WebXR).
  - `START_SCREEN_IMPLEMENTATION_28.md` — Este reporte de implementación y validación.
- **Modificados:**
  - `package.json` / `package-lock.json` — Añadido `gsap`.
  - `src/styles/index.css` — Importación de `./crt.css` y fondo `#060d1c`.
  - `src/app/store.ts` — Estados `crtEnabled`, `crtIntensity`, `cloudQuality` y `activeCoverSection`.
  - `src/experience/environment/PadEnvironment.tsx` — Conexión de `cloudQuality` desde Configuración a `CumulusClouds`.
  - `src/components/interface/StartScreen.tsx` — Portada oficial `16:9` (`object-contain`), secuencia GSAP de encendido/revelado, transición cinematográfica al escenario 3D y soporte responsive sin scrollbars.

---

## 3. Validación ejecutada

- **`npm run typecheck`:** Aprobado (`0` errores).
- **`npm run build`:** Aprobado (`339 ms`, bundle en `dist/`).
- **Zonas interactivas y modales:** Probados en navegador (`http://localhost:5173/`) **INICIAR MISIÓN**, **LA MISIÓN**, **CONFIGURACIÓN** y cierre de modales.
- **Navegación por teclado:** Probada con `Tab` y `ArrowDown` sobre las zonas transparentes con indicador `:focus-visible` activo.
- **Redimensionamiento y móvil:** Probado en `1280×720` y `390×844` manteniendo relación `16:9` íntegra (`object-contain`) sin recortes ni barras de desplazamiento.
- **Entrada al escenario Three.js:** Transición GSAP verificada cargando una única instancia de la escena (`GLB cargado · 100 mallas · 92,210 triángulos · 119 FPS · 8.4 ms`, `0` errores de consola).
- **WebXR:** Flujo `requestVRSession` / `attachVRSessionToRenderer` conservado intacto a nivel de código.
