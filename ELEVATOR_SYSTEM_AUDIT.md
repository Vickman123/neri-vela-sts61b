# Auditoría del Sistema de Elevador FSS (`ELEVATOR_SYSTEM_AUDIT.md`)

## 1. Diagnóstico del comportamiento actual (`v0.35-audit-baseline`)

1. **Por qué no se veía la cabina ni la puerta real:** `FSS_Elevator_And_Decks` en el GLB es un volumen sólido cerrado (`X: [-29.7, -18.3]`). Al ubicar `FSS_Industrial_Elevator_Cabin` en `X = -23.8`, quedaba oculta tras las paredes opacas del núcleo.
2. **Por qué no aparecía o no respondía el panel al pulsar `E` en ciertos puntos:**
   - `isNearElevatorDoor` exigía `X ∈ [-22.5, -19.5]` en Nivel B/C, y si el elevador ya estaba en el piso del jugador y éste pulsaba `E` desde fuera, el sistema volvía a llamar al mismo piso sin abrir un panel de selección ni invitar a entrar.
3. **Por qué ocurría sensación de teletransporte:**
   - Los botones de piso del HUD permitían enviar la cabina vacía o cambiar bruscamente de `observationLevel` en `FirstPersonControls.tsx` cuando `levelTeleportSeq` o `elevatorRiding` se activaban sin fase previa de `ENTERING` / `DOORS_CLOSING`.

---

## 2. Máquina de Estados Propuesta (9 estados)

```text
IDLE ──(proximidad puerta)──▶ APPROACH ──(pulsar E)──▶ INTERACTION
  ▲                                                        │
  │                                            (seleccionar piso A/B/C)
  │                                                        ▼
EXITING ◀── DOORS_OPENING ◀── ARRIVING ◀── MOVING ◀── DOORS_CLOSING ◀── ENTERING
```

### Definición de estados
1. **`IDLE`**: Cabina detenida en `currentFloor`, puertas cerradas o abiertas según último viaje, sin jugador cerca.
2. **`APPROACH`**: El jugador entra en la zona de vestíbulo (`dist < 3.5 m`). Se muestra `E · Interactuar con elevador`.
3. **`INTERACTION`**: Al pulsar `E` (o clic en controlador VR), se abre el panel discreto de destino (`Piso A · 0.8 m`, `Piso B · 11.6 m`, `Piso C · 42.0 m`). Si la cabina está en otro piso, primero se llama automáticamente y se abren puertas al llegar.
4. **`ENTERING`**: Si el jugador eligió otro piso desde fuera, entra a la cabina (o es guiado suavemente al centro de la plataforma interior sin salto brusco) y se bloquea el cruce del umbral.
5. **`DOORS_CLOSING`**: Animación progresiva de cierre de puertas corredizas (`0.8 s`). El movimiento vertical no inicia hasta que `doorOpenFactor <= 0.02`.
6. **`MOVING`**: Desplazamiento vertical físico continuo (`4.5 m/s` con aceleración/frenado suave). La cámara acompaña exactamente a `cabin.position.y + eyeHeight` sin desfase ni vibración.
7. **`ARRIVING`**: Desaceleración suave al alcanzar `targetY`, actualización del indicador de piso y bloqueo en `targetFloor`.
8. **`DOORS_OPENING`**: Apertura progresiva de puertas (`0.8 s`).
9. **`EXITING`**: Liberación de colisiones de puerta para caminar libremente hacia la plataforma de destino (`Nivel A`, `B` o `C`), volviendo a `IDLE` al alejarse.
