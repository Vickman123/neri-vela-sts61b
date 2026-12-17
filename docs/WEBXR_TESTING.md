# Guía de Pruebas WebXR — Escritorio y Meta Quest 3S

## 1. Requisitos de contexto seguro

La **WebXR Device API** (`navigator.xr`) requiere un contexto seguro (`https://` o `http://localhost`). En pruebas en red local hacia **Meta Quest 3S**, se debe servir mediante HTTPS o túnel seguro (por ejemplo, `adb reverse tcp:5173 tcp:5173` por USB para acceder vía `http://localhost:5173` desde el navegador del visor).

## 2. Verificación de compatibilidad

- En navegadores de escritorio sin visor conectado o sin soporte WebXR, el botón **Entrar en VR** permanece deshabilitado y muestra el estado real reportado por el navegador.
- En **Meta Quest Browser** (Quest 3S), `isSessionSupported('immersive-vr')` habilita el botón **Entrar en VR**.

## 3. Objetivo de rendimiento

- **Referencia objetivo en Meta Quest 3S:** mínimo `72 FPS` iniciales (buscando `90 FPS` según presupuesto de draw calls y resolución).
- Las mediciones finales de FPS deberán realizarse directamente en el dispositivo Meta Quest 3S usando *OVR Metrics Tool* o *Meta Quest Developer Hub* una vez incorporado el GLB definitivo.
