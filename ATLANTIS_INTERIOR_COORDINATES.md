# ATLANTIS_INTERIOR_COORDINATES.md
**Proyecto:** NERI VELA — MISIÓN STS-61-B (OV-104 *Atlantis*, Noviembre 1985)  
**Archivo exterior auditado:** `neri_vela_sts61b_v24_working.blend` (sin modificaciones)  
**Sistema de coordenadas:** Blender Z-up (metros, escala 1:1). En Three.js: `X_3js = X_bl`, `Y_3js = Z_bl`, `Z_3js = -Y_bl`.

---

## 1. Envolvente del Fuselaje Delantero (`Atlantis_Fuselage`)

| Estación `Z_bl` (m) | Ancho `X` (m) | Profundidad `Y_bl` (m) | Uso interior propuesto |
|---|---|---|---|
| `39.60 – 41.90` | `[-2.50, +2.50]` | `[-8.40, -3.12]` | Compartimento inferior / Airlock interno (`Ø 1.60 m × 2.11 m`) |
| `41.92` (Umbral) | `[-2.48, +2.48]` | `[-8.32, -3.14]` | Piso principal **Middeck** (nivel de entrada desde White Room) |
| `44.00` | `[-2.15, +2.15]` | `[-6.48, -3.18]` | Techo Middeck / Escotilla intercubierta (`26" × 28"`) |
| `44.40 – 46.60` | `[-1.85, +1.85]` | `[-5.90, -3.22]` | **Flight Deck** (consolas, asientos CDR/PLT, estación RMS) |

---

## 2. Coordenadas de Entrada y Acoplamiento (`White Room` → `Atlantis`)

- **Portal White Room (`V21_Atlantis_Hatch_Threshold`):**
  - Blender: `X [-3.98, -3.22]`, `Y_bl [-4.86, -3.40]`, `Z_bl [41.91, 41.95]`
  - Centro del portal: `(-3.581, -4.136, 41.920)`
  - Vector normal hacia el interior (`N_in`): `(0.9150, -0.4032, 0.0)`
  - Vector tangente (`T_vec`): `(0.4038, 0.9148, 0.0)`
- **Escotilla lateral (`V21_Atlantis_Hatch_Door`):**
  - Blender: `X [-3.95, -3.29]`, `Y_bl [-4.81, -3.43]`, `Z_bl [41.94, 44.06]`
  - Apertura en `Atlantis_Fuselage`: `4` caras de babor en `X < -1.95`, `Y_bl [-4.95, -4.05]`, `Z_bl [41.80, 44.10]`
- **Ancla de alineación (`ATLANTIS_INTERIOR_ANCHOR`):**
  - Blender: `(0.000, -4.700, 41.920)`
  - Three.js: `(0.000, 41.920, +4.700)`

---

## 3. Ventanas de Cabina (`Atlantis_Cockpit_Windows`)

- Blender: `X [-1.78, +1.78]`, `Y_bl [-7.85, -6.44]`, `Z_bl [42.84, 44.52]`
- Geometrías exteriores que podrían bloquear la cámara interior:
  - Caras externas de `Atlantis_Fuselage` por encima de `Z_bl = 44.20` al mirar por el parabrisas del **Flight Deck** → en Three.js se ocultará selectivamente `Atlantis_Fuselage` mientras `inAtlantisInterior === true`, conservando las ventanas y el interior presurizado visibles.

---

## 4. Referencias Históricas Aplicadas (STS-61-B, 1985)

- **Crew Module:** ~`71.5–74.3 m³` (`2,525–2,625 ft³`), atmósfera `14.7 psi` (`N₂/O₂`).
- **Middeck:** ~`160 ft²` de superficie total (~`100 ft²` transitables), armarios modulares de almacenamiento, galley, estación de higiene, asientos de lanzamiento y escotilla lateral de babor; escalera vertical hacia abertura `0.66 m × 0.71 m` (`26" × 28"`) al Flight Deck.
- **Flight Deck:** Asiento Comandante (izquierda) y Piloto (derecha), 3 CRT monocromáticos de los años 80 + interruptores físicos + paneles superiores (sin glass cockpit MEDS de los años 2000), 6 parabrisas frontales + 2 ventanas superiores + 2 posteriores hacia bodega de carga.
- **Airlock:** Configuración interna cilíndrica (`Ø 1.60 m`, longitud `2.11 m`) con escotilla tipo `D` (`1.02 m × 0.91 m`) para 2 astronautas en traje EMU (sin adaptador ODS/ISS posterior a 1995).
