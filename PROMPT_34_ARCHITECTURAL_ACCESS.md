# PROMPT 34 — Refinamiento de Accesos, Arquitectura y Movilidad Realista

**Fecha:** 2026-12-17  
**Proyecto:** NERI VELA — STS-61-B (`Vickman123/neri-vela-sts61b`)

---

## 1. Auditoría y limpieza

- Se eliminó `IndustrialAccessStairs.tsx` (peldaños flotantes sin zancas y rampa recta artificial de 30 m en el exterior de la torre FSS).
- Se conservó íntegro `public/models/neri_vela_sts61b_v17_final_test.glb` sin alterar geometría ni materiales originales.

---

## 2. Nueva arquitectura de acceso físico

- **Torre de escaleras en 2 tramos (`MLPServiceStairTower.tsx`):**
  - Ubicada en el sector suroeste de MLP-2 (`x: [-14.2, -7.8]`, `z: [23.5, 35.2]`) sin atravesar pedestales ni muros.
  - Incluye 4 columnas estructurales ancladas al apron de concreto (`Y = 0.8 m`), vigas zancas laterales en ambos tramos, peldaños instanciados de rejilla industrial, descanso intermedio (`Y = 6.2 m`) y barandales tubulares perimetrales.
- **Pasarela metálica y Elevador Industrial FSS (`FSSIndustrialElevator.tsx`):**
  - Pasarela con barandales conectando el borde oeste de MLP-2 (`Y = 11.6 m`) directamente con el vestíbulo del elevador dentro de `FSS_Elevator_And_Decks` (`x = -23.8, z = -8.0`).
  - Cabina metálica cerrada con suelo de rejilla, puertas corredizas animadas en la cara este, desplazamiento vertical progresivo (`5.2 m/s`) entre `Nivel A (0.8 m)`, `Nivel B (11.6 m)` y `Nivel C (42.0 m)`, y cámara acompañada suavemente dentro de la cabina (sin teletransportación instantánea).

---

## 3. Movilidad, Física e Indicadores Contextuales

- **Física continua (`collisionSystem.ts`, `FirstPersonControls.tsx`):** Detección por tramos, descanso, pasarela y cabina; colisiones con barandales y estructuras; sin saltos repentinos de altura.
- **Indicadores discretos en HUD (`HUD.tsx`):**
  - `W · Subir escaleras` / `S · Bajar escaleras` al acercarse o transitar los tramos.
  - `E · Interactuar con elevador` + selector `[Piso A] [Piso B] [Piso C]` únicamente al estar junto a las puertas o dentro de la cabina.
- **Accesos rápidos conservados:** `Nivel A · Terreno`, `Nivel B · MLP-2` y `Nivel C · Torre FSS` permanecen en el HUD como puntos de recuperación rápida.

---

## 4. Validación y Estado

- `npm run typecheck`: aprobado (`0` errores).
- `npm run build`: aprobado.
- Pruebas físicas en navegador: torre de escaleras, pasarela, elevador industrial y 3 niveles verificados sin errores de consola.
- **Pendientes en hardware físico:** Validación de elevador y confort 6DoF directamente en **Meta Quest 3S** (`72–90 FPS`).
