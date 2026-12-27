# NERI VELA — STS-61-B | Space Shuttle Atlantis (OV-104) 3D & WebXR Experience

[![Deploy to GitHub Pages](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0ea5e9?style=for-the-badge&logo=github)](https://vickman123.github.io/neri-vela-sts61b/)
[![Autor](https://img.shields.io/badge/Autor-V%C3%ADctor%20Manuel%20Carre%C3%B1o%20Garavito-f59e0b?style=for-the-badge)](https://github.com/Vickman123)
[![WebXR](https://img.shields.io/badge/WebXR-Meta%20Quest%203S%20Ready-10b981?style=for-the-badge)](https://vickman123.github.io/neri-vela-sts61b/)

Experiencia educativa inmersiva en **Three.js, React, TypeScript y WebXR** en homenaje al **Dr. Rodolfo Neri Vela** —primer astronauta mexicano en viajar al espacio— y a la histórica misión **NASA STS-61-B** del transbordador espacial ***Atlantis* (OV-104)**, lanzada en noviembre de 1985 desde el complejo **LC-39A / MLP-2** del Centro Espacial Kennedy.

**Desarrollado por:** **Víctor Manuel Carreño Garavito** ([`@Vickman123`](https://github.com/Vickman123))  
**Demo interactiva en vivo:** **https://vickman123.github.io/neri-vela-sts61b/**

---

## Dr. Rodolfo Neri Vela y la Misión STS-61-B (1985)

El **Dr. Rodolfo Neri Vela** participó como Especialista de Carga Útil (*Payload Specialist*) a bordo del transbordador espacial **Atlantis (OV-104)** en la misión **STS-61-B** (26 de noviembre – 3 de diciembre de 1985), llevando a órbita el satélite mexicano **Morelos II** y realizando experimentos científicos de ingeniería y fisiología espacial.

Esta reconstrucción 3D histórica permite recorrer en primera persona (escritorio y realidad virtual **Meta Quest 3S**) la plataforma de lanzamiento **LC-39A** con su configuración de 1985 e ingresar físicamente al interior presurizado del transbordador *Atlantis*.

---

## Características de la experiencia inmersiva

- **Complejo de lanzamiento LC-39A / MLP-2 (1985):** Plataforma móvil MLP-2, trinchera de llamas, tanques criogénicos LH2/LOX, torre **FSS** (*Fixed Service Structure*) y **RSS** (*Rotating Service Structure*).
- **Transbordador espacial *Atlantis* (OV-104):** Escala real 1:1 en plataforma con Tanque Externo (ET), propulsores sólidos (SRB) e identidad visual histórica de 1985 (*NASA Worm*, bandera estadounidense e insignias).
- **Recorrido físico completo:**
  - Escaleras industriales Este (`Nivel A · Terreno 0.8 m → Nivel B · MLP-2 11.6 m`).
  - Elevador industrial tipo C de la torre FSS (`Nivel A ↔ Nivel B ↔ Nivel C 42.0 m`) con puertas corredizas y panel físico interior (`↑ SUBIR` / `↓ BAJAR`).
  - Pasarela de transferencia y brazo de acceso retráctil **OAA** (*Orbiter Access Arm*, estado recogido y desplegado) hacia el **White Room**.
  - Escotilla articulada lateral del *Atlantis* con bisagras, sello perimetral y ventana circular de 10".
- **Interior histórico del *Atlantis* (1985):** Carga bajo demanda de **Middeck** (armarios modulares, galley, asientos, escalera intercubierta), **Flight Deck** (consolas con 3 CRT monocromáticos de los años 80, asientos CDR/PLT, estación RMS) y **Airlock** cilíndrico interno de la época STS-61-B.

---

## Autoría y contacto

- **Autor y creador:** **Víctor Manuel Carreño Garavito**
- **GitHub:** [https://github.com/Vickman123](https://github.com/Vickman123)
- **Repositorio:** [https://github.com/Vickman123/neri-vela-sts61b](https://github.com/Vickman123/neri-vela-sts61b)
- **Sitio web en vivo:** [https://vickman123.github.io/neri-vela-sts61b/](https://vickman123.github.io/neri-vela-sts61b/)

---

## Stack tecnológico

- **React 19** + **TypeScript 5** + **Vite 8**
- **Three.js** + **@react-three/fiber** + **@react-three/drei** + **GSAP**
- **WebXR Device API** (optimizado para Meta Quest 3S con *foveated rendering*)
- **Zustand** (estado global)
- **Tailwind CSS v4** + **Lucide React**
- **Blender 5.3.1** (modelado arquitectónico y exportación GLB optimizada)

---

## Instalación y ejecución local

```bash
git clone https://github.com/Vickman123/neri-vela-sts61b.git
cd neri-vela-sts61b
npm install
npm run dev
```

### Comandos disponibles

```bash
npm run typecheck   # Verificación estricta de TypeScript
npm run build       # Compilación de producción (dist/)
npm run preview     # Vista previa local del build de producción
```

---

## Modelos 3D (GLB)

- `public/models/neri_vela_sts61b_v26_test.glb` — Complejo de lanzamiento LC-39A, Atlantis OV-104 y escotilla articulada.
- `public/models/atlantis_interior_v01.glb` — Interior del Crew Module (Middeck, Flight Deck y Airlock STS-61-B), cargado bajo demanda.

---

## Documentación técnica

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Arquitectura modular y flujo de estado/escena.
- [docs/ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md) — Flujo de exportación Blender → GLB y reglas de integridad.
- [docs/WEBXR_TESTING.md](docs/WEBXR_TESTING.md) — Guía de pruebas en escritorio y Meta Quest 3S.
- [ATLANTIS_INTERIOR_COORDINATES.md](ATLANTIS_INTERIOR_COORDINATES.md) — Coordenadas verificadas del interior del Atlantis.
- [ATLANTIS_INTERIOR_REPORT.md](ATLANTIS_INTERIOR_REPORT.md) — Reporte de integración del interior.
- [PROMPT_36_STABILIZATION_REPORT.md](PROMPT_36_STABILIZATION_REPORT.md) — Auditoría de estabilización e interacción.

---

## Palabras clave / Keywords

`Rodolfo Neri Vela` · `Dr. Rodolfo Neri Vela` · `STS-61-B` · `Space Shuttle Atlantis` · `OV-104` · `Primer Astronauta Mexicano` · `Morelos II` · `Kennedy Space Center LC-39A` · `Víctor Manuel Carreño Garavito` · `Vickman123` · `Three.js` · `WebXR` · `Meta Quest 3S` · `Simulador Espacial 3D`
