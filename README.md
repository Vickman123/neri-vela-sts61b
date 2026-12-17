# NERI VELA — STS-61-B

Experiencia educativa inmersiva en **Three.js + React + TypeScript + WebXR** sobre la misión **STS-61-B** del transbordador espacial *Atlantis* (OV-104, noviembre de 1985) desde el complejo de lanzamiento **LC-39A / MLP-2**, en la que participó el astronauta mexicano **Dr. Rodolfo Neri Vela**.

## Stack tecnológico

- **React 19** + **TypeScript 5** + **Vite 8**
- **Three.js** + **@react-three/fiber** + **@react-three/drei**
- **WebXR Device API** (preparado para Meta Quest 3S)
- **Zustand** (estado global ligero)
- **Tailwind CSS v4** + **Lucide React**

## Instalación y ejecución

```bash
npm install
npm run dev
```

### Otros comandos

```bash
npm run typecheck   # Verificación estricta de TypeScript
npm run build       # Compilación de producción (dist/)
npm run preview     # Vista previa local del build de producción
```

## Carga del modelo 3D (GLB)

La aplicación espera el activo exportado desde Blender en:

```text
public/models/neri_vela_sts61b_v17_final_test.glb
```

Si el archivo aún no se encuentra en `public/models/`, la aplicación arranca normalmente en modo escritorio y muestra un aviso informativo sin sustituir el transbordador con geometría ficticia.

## Documentación técnica

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Arquitectura modular y flujo de estado/escena.
- [docs/ASSET_PIPELINE.md](docs/ASSET_PIPELINE.md) — Flujo de exportación Blender → GLB y reglas de integridad.
- [docs/WEBXR_TESTING.md](docs/WEBXR_TESTING.md) — Guía de pruebas en escritorio y Meta Quest 3S.
