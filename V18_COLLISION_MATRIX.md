# Matriz de Colisiones y Recorrido de Validación — v18 (`V18_COLLISION_MATRIX.md`)

| Zona / Volumen | Tipo | Nivel A (`0.8 m`) | Nivel B (`11.6 m`) | Nivel C (`42.0 m`) |
| :--- | :--- | :--- | :--- | :--- |
| `Pad_Concrete_Apron` | Suelo transitable | Transitable (`Y=0.8`) | N/A | N/A |
| `FlameTrench_Wall_W / E` | Bloqueante | Colisión sólida (`X: ±10..±16`) | N/A | N/A |
| `MLP_Pedestal_*` (4) | Bloqueante | Colisión sólida | N/A | N/A |
| `FSS_Concrete_Foundation` | Bloqueante | Colisión sólida (`Y=0.8..4.4`) | N/A | N/A |
| `Torre de escaleras A ↔ B` | Rampa 2 tramos | Acceso desde `Z=+2.0` | Desembarco `X=-20.5` | N/A |
| `MLP_Deck` | Plataforma | Bloqueante (muros) | Transitable (`Y=11.6`) | N/A |
| `MLP_Safety_Railings` | Barandal | N/A | Bloqueante salvo vano | N/A |
| `Atlantis / ET / SRB` | Bloqueante | Bloqueante | Colisión estricta | Colisión estricta |
| `Pasarela MLP ↔ FSS` | Pasarela | N/A | Transitable (`Y=11.6`) | N/A |
| `Cabina Elevador FSS` | Móvil (9 estados) | Puerta abierta en `A` | Puerta abierta en `B` | Puerta abierta en `C` |
| `Plataforma FSS Nivel C` | Plataforma | N/A | N/A | Transitable (`Y=42.0`) |

## Recorrido de prueba para validación humana
1. Iniciar en `(-28, 0.8, 48)` → caminar sin bloqueos alrededor de `MLP-2` y trinchera.
2. Subir Tramo 1 → Descanso `6.2 m` → Tramo 2 → cruzar vano real hacia `MLP-2` (`11.6 m`).
3. Caminar hacia `TSM` y `SSME` verificando colisión con `Atlantis` y `SRB`.
4. Cruzar pasarela oeste → entrar a cabina del elevador (`INTERACTION → ENTERING → DOORS_CLOSING → MOVING`).
5. Desembarcar en `Nivel C` (`42.0 m`) frente al `FSS_Orbiter_Access_Arm` y descender de regreso sin saltos.
