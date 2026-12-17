# PROMPT 26 — Implementación y Validación WebXR (Meta Quest 3S)

**Repositorio:** `Vickman123/neri-vela-sts61b`  
**Modelo:** `public/models/neri_vela_sts61b_v17_final_test.glb`  
**Fecha:** 2026-12-17

---

## 1. Auditoría inicial y mejoras implementadas

| Área | Estado previo | Implementación completada |
| :--- | :--- | :--- |
| **Sesión WebXR (`webxrSupport.ts`)** | Detección real (`isSessionSupported`) y entrada básica. | Añadido `requestVRSession` (dentro del gesto de usuario en `StartScreen`), `attachVRSessionToRenderer` (`local-floor` + `setFoveation(1)`), y `exitVRSession` (`session.end()`). |
| **Rig espacial VR (`SceneRoot.tsx`)** | Sin offset de usuario en `local-floor` (riesgo de aparecer en `[0,0,0]` dentro de la MLP). | `XR_User_Rig` posicionado en `[-30, 0.8, 52]` (`yaw: -0.45 rad`) sobre el apron de concreto frente a Atlantis en escala real `1:1`. |
| **Controladores (`XRControllers.tsx`)** | Rayos simples y evento `select`. | Eventos `connected` / `disconnected`, lectura de `handedness`, botones y ejes (`thumbstick`) sin asignaciones por frame, grips visuales y raycasting (`castRayAgainstObjects`). |
| **Panel de métricas (`MetricsPanel.tsx`)** | Solo resumen estático de carga en HUD. | Panel conmutable con **FPS reales**, **Frame time (ms)**, **Draw calls**, **Triángulos**, **Texturas GPU**, **Geometrías** y **Carga GLB (ms)** por separado. |
| **Perfil VR Quest 3S (`PadEnvironment.tsx`, `PadLighting.tsx`)** | Mismo perfil que escritorio. | En `xrSessionActive`: nubes en calidad `'medium'` (`cloudDensity: 0.5`), sombras direccionales desactivadas y `setFoveation(1)`. |

---

## 2. Guía de pruebas físicas en Meta Quest 3S

1. **Acceso mediante HTTPS:** Servir la aplicación por `https://` (o túnel USB `adb reverse tcp:5173 tcp:5173` hacia `http://localhost:5173`).
2. **Apertura en Meta Quest Browser:** Verificar que el botón **Entrar en VR** se habilita automáticamente por `navigator.xr.isSessionSupported('immersive-vr')`.
3. **Inicio y salida de sesión VR:** Comprobar transición limpia a `immersive-vr` (`local-floor`) y retorno a escritorio con **Salir de VR**.
4. **Seguimiento de cabeza (6DoF):** Girar libremente hacia la proa de Atlantis, ET, SRB, FSS y RSS sin mareos ni saltos de cámara.
5. **Controladores Touch Plus:** Confirmar rayos en ambos mandos, detección `left`/`right` y lectura de ejes/botones en el panel de métricas.
6. **Escala y altura:** Verificar altura ocular natural sobre el apron de concreto (`Y = 0.8 m`) frente al conjunto de lanzamiento (`~57 m` de altura).
7. **Rendimiento sostenido y estabilidad térmica:** Medir con *OVR Metrics Tool* buscando `>= 72 FPS` estables (objetivo `90 FPS`) y estabilidad térmica durante sesiones continuas.

---

## 3. Lista de pendientes para validación física (No declaradas aprobadas)

- [ ] Ejecución real en **Meta Quest 3S** vía **Meta Quest Browser** sobre HTTPS / `adb reverse`.
- [ ] Medición real de **FPS** y **Frame time** en hardware autónomo (objetivo `72–90 FPS`).
- [ ] Validación física de seguimiento de cabeza 6DoF, escala `1:1` y respuesta de ambos mandos **Touch Plus**.
- [ ] Evaluación de temperatura y estabilidad sostenida en sesiones prolongadas.
