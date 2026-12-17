# Plano de Coordenadas Reales — Complejo LC-39A (GLB v17)

**Sistema de coordenadas:** Three.js / glTF (`+Y` arriba, metros `1:1`).  
**Origen `(0, 0, 0)`:** Centro geométrico del conjunto bajo `MLP_Deck` / `Flame_Deflector_Wedge`.

---

## 1. Dimensiones y cotas globales medidas del GLB (`83` nodos, `75` mallas)

| Estructura / Objeto | Min `(X, Y, Z)` m | Max `(X, Y, Z)` m | Cota transitable / Función |
| :--- | :--- | :--- | :--- |
| `Pad_Concrete_Apron` | `(-65.0, 0.0, -55.0)` | `(65.0, 0.8, 55.0)` | **Nivel A:** `Y = 0.80 m` |
| `Pad_Support_Bunker` | `(-66.0, 0.0, 42.0)` | `(-50.0, 5.0, 54.0)` | Búnker suroeste |
| `Flame_Deflector_Wedge` | `(-9.5, 0.8, -14.0)` | `(9.5, 4.15, 14.0)` | Deflector central en trinchera |
| `FlameTrench_Wall_W` | `(-16.0, 0.8, -34.0)` | `(-10.0, 4.4, 34.0)` | Muro oeste trinchera (bloquea `X: -16..-10`) |
| `FlameTrench_Wall_E` | `(10.0, 0.8, -34.0)` | `(16.0, 4.4, 34.0)` | Muro este trinchera (bloquea `X: 10..16`) |
| `MLP_Pedestal_*` (4) | `(±16.25, 0.8, ±18.25)` | `(±19.75, 4.4, ±21.75)` | Pedestales de apoyo de MLP-2 |
| `MLP_Deck_West / East / N / S` | `(-20.5, 4.4, -24.0)` | `(20.5, 11.6, 24.0)` | **Nivel B:** `Y = 11.60 m` |
| `MLP_Safety_Railings` | `(-20.4, 11.6, -24.05)` | `(20.4, 12.74, 24.05)` | Barandales perimetrales MLP-2 |
| `MLP_Access_Stairs_And_Bridge` | `(-19.1, 4.29, -9.5)` | `(13.1, 11.93, 25.55)` | Puente/rampa base del modelo |
| `FSS_Concrete_Foundation` | `(-32.5, 0.8, -16.0)` | `(-16.0, 4.4, 0.0)` | Cimiento sólido de la torre FSS |
| `FSS_Modular_Structure` | `(-30.38, 4.28, -14.38)` | `(-17.62, 79.62, -1.62)` | Torre fija de servicio |
| `FSS_Elevator_And_Decks` | `(-29.7, 4.4, -13.7)` | `(-18.3, 75.0, -2.3)` | Núcleo de elevador (volumen cerrado) |
| `FSS_Orbiter_Access_Arm` | `(-18.96, 41.6, -3.43)` | `(-3.04, 44.4, 5.03)` | **Nivel C:** `Y = 42.0 m` (brazo acceso cabina) |
| `FSS_White_Room` | `(-4.11, 41.5, 2.95)` | `(-0.49, 44.5, 6.45)` | Cuarto blanco junto a escotilla Atlantis |
| `FSS_Lightning_Mast` | `(-24.9, 79.4, -8.9)` | `(-23.1, 103.4, -7.1)` | Pararrayos superior (`103.4 m`) |
| `RSS_Support_Tower_And_Bogies` | `(-30.1, 1.42, 17.93)` | `(-21.9, 23.6, 20.48)` | Base RSS retraída suroeste |
| `Atlantis_Fuselage` | `(-2.6, 14.0, 3.12)` | `(2.6, 48.3, 8.42)` | Orbitador OV-104 |
| `ET_Main_Tank` | `(-4.2, 14.5, -6.2)` | `(4.2, 50.5, 2.2)` | Tanque Externo |
| `SRB_Left` / `SRB_Right` | `(±3.65, 11.6, -4.55)` | `(±8.75, 57.1, 0.55)` | Cohetes aceleradores sólidos |

---

## 2. Espacios libres verificados para accesos

- **Zona libre para escalera `A ↔ B` (Oeste despejado):** `X: [-25.5, -20.5]`, `Z: [2.0, 15.5]`, `Y: 0.8 m → 11.6 m` (libre de `FlameTrench_Wall_W`, libre de `MLP_Pedestal_-18`, libre de `FSS_Concrete_Foundation` en `Z <= 0` y libre de `RSS_Support_Tower` en `Z >= 17.93`).
- **Zona libre para escalera `A ↔ B` (Este despejado):** `X: [+20.5, +26.5]`, `Z: [-10.0, +10.0]`, `Y: 0.8 m → 11.6 m`.
- **Zona libre para elevador visible `A/B ↔ C`:** Adosado al flanco este de `FSS_Modular_Structure` (`X: [-17.6, -14.4]`, `Z: [-10.0, -5.5]`), conectando directamente al borde oeste de `MLP_Deck` (`Y = 11.6 m`) y al arranque de `FSS_Orbiter_Access_Arm` (`Y = 41.6..42.0 m`).
