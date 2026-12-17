# PROMPT 24 — Auditoría Visual Blender vs. Three.js (Atlantis STS-61-B v17)

**Modelo evaluado:** `public/models/neri_vela_sts61b_v17_final_test.glb` (`5.0 MB`, sin modificar)  
**Fecha:** 2026-12-17

---

## 1. Auditoría de Materiales y Texturas

| Aspecto | Hallazgo en GLB / Three.js | Corrección aplicada en Three.js (`glbLoader.ts`) |
| :--- | :--- | :--- |
| **Normal Map inválido en `Mat_Orbiter_White` / `Mat_TPS_Tile_Dark` / `Mat_RCC_Carbon` / `Mat_SSME_Nozzle`** | Blender exportó `Atlantis_Exterior_Atlas_Roughness` (escala de grises) como `normalTexture` (`index: 0`), lo que invertía/inclinaba normales por cara en Three.js generando un patrón de cuadros claros y oscuros en fuselaje y alas. | Se desacopla `mat.normalMap = null` en tiempo de carga cuando el nombre de textura contiene `Roughness`, restaurando superficies blancas limpias y uniformes como en Blender. |
| **Canales UV negativos (`texCoord: -1`)** | `FSS_WhiteRoom_Mesh`, `MLP_Tail_Service_Masts_Mesh` y `Atlantis_PayloadBay_Hinges_Mesh` presentaban `texCoord: -1` en el glTF. | Se normaliza `tex.channel = 0` cuando `channel < 0`. |
| **Color Space** | Verificado explícitamente por tipo de mapa. | `SRGBColorSpace` para `map` (Albedo) y `NoColorSpace` para `roughnessMap` / `metalnessMap`. |
| **Transparencia y Decals (`Mat_Atlantis_Decals`)** | Exportado con `alphaMode: MASK`, `alphaCutoff: 0.45`. | Configurado `transparent = false` y `alphaTest = 0.45`, logrando recorte nítido en `NASA` Worm, `Atlantis`, `USA`, banderas y `MLP-2`. |

---

## 2. Iluminación, Color Management y Cámara

- **IBL (`RoomEnvironment` + `PMREMGenerator`):** `scene.environmentIntensity = 0.65` para dar reflejos metálicos realistas a `Mat_Steel` (FSS, RSS, MLP-2 y TSM) y `Mat_SSME_Nozzle`.
- **Luces de escena:** `AmbientLight` (`0.35`), `HemisphereLight` (`#e4effc` / `#5c6358`, `0.85`), `DirectionalLight` (`[85, 130, 95]`, `2.0`, `#fff7eb`, sombras `1024×1024`, `shadow-bias: -0.0005`).
- **Color Management:** `ACESFilmicToneMapping`, `toneMappingExposure: 0.95`, `SRGBColorSpace`.
- **Cámara inicial:** Posición `[-68, 44, 88]` mirando a `[0, 26, 2]`, `fov: 48`, mostrando en un solo encuadre Atlantis, Tanque Externo, ambos SRB, FSS/RSS y `MLP-2`.

---

## 3. Estado de Rendimiento y Carga (Observado en Navegador)

- **Indicador real en HUD:** `GLB cargado · 100 mallas · 91,268 triángulos · 8 texturas · 57 ms`
- **Errores de consola:** `0` errores reportados.
- **Meta Quest 3S:** No se declaran FPS en visor autónomo hasta ejecutar pruebas físicas en el dispositivo.
