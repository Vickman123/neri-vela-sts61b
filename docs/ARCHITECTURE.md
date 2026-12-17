# Arquitectura del Proyecto — NERI VELA STS-61-B

## Estructura de directorios

```text
src/
  app/                  # Orquestador raíz (App.tsx) y store global Zustand (store.ts)
  components/
    experience/         # Contenedor de viewport 3D + HUD + overlay de carga
    interface/          # Pantalla inicial (StartScreen.tsx) y HUD en escena (HUD.tsx)
    loading/            # Indicador de progreso y estado de GLB faltante/error
  core/
    engine/             # Configuración de WebGLRenderer y cámara (rendererConfig.ts)
    scene/              # Raíz R3F (<Canvas>) y puente de ciclo de vida WebXR
    camera/             # Rig de cámara y OrbitControls en escritorio
    lighting/           # Iluminación direccional, hemisférica y ambiental para LC-39A
  experience/
    launch-complex/     # Montaje del GLB sin alterar materiales ni geometría
    shuttle/            # Nombres canónicos de nodos del orbitador, ET, SRB y torre
    environment/        # Plano de referencia y entorno base
  xr/
    session/            # Detección real de navigator.xr y solicitud de sesión immersive-vr
    controllers/        # Rayos de controladores WebXR y eventos select
    locomotion/         # Base de intersección en suelo para futuro teletransporte
  systems/
    assets/             # GLTFLoader con verificación HEAD y liberación de memoria
    audio/              # Stub inicial de AudioManager para futuras locuciones
    interaction/        # Utilidad compartida de Raycaster sin asignaciones por frame
  data/                 # Metadatos históricos verificados de STS-61-B
  hooks/                # Hooks de ciclo de vida (useWebXRSupport)
  styles/               # Estilos globales con Tailwind CSS v4
  utils/                # Utilidades de limpieza de memoria Three.js y formateo
```

## Decisiones clave

1. **Sin sustitución de activos:** Si el archivo `/models/neri_vela_sts61b_v17_final_test.glb` no existe, el cargador detecta el estado `missing` (incluyendo validación de `content-type` ante el fallback HTML de Vite) e informa al usuario.
2. **Presupuesto de rendimiento:** `dpr` acotado a `[1, 1.5]`, sombras de `1024×1024` y limpieza explícita de geometrías/materiales/texturas al desmontar (`disposeObject3D`).
3. **WebXR honesto:** La compatibilidad se consulta exclusivamente mediante `navigator.xr.isSessionSupported('immersive-vr')` sin emulación falsa.
