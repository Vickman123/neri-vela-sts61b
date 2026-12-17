# Coordenadas de Accesos Propuestas — v18 (`V18_ACCESS_COORDINATES.md`)

**Sistema de referencia:** Three.js / glTF (`+Y` vertical, metros `1:1`).

| Elemento | Rango X (m) | Rango Y (m) | Rango Z Three.js (m) | Observaciones |
| :--- | :--- | :--- | :--- | :--- |
| **Nivel A · Apron** | `[-65.0, +65.0]` | `0.80` | `[-55.0, +55.0]` | Terreno de concreto industrial |
| **Escalera A ↔ B (Flanco Oeste libre)** | `[-25.5, -20.5]` | `0.80 → 11.60` | `[+2.0, +14.5]` | Libre de `FlameTrench_Wall_W`, `FSS_Foundation` y `RSS` |
| **Vano en barandal MLP-2** | `-20.4` | `11.60 → 12.74` | `[+2.0, +4.4]` | Abertura real de `2.4 m` en `MLP_Safety_Railings` |
| **Nivel B · Cubierta MLP-2** | `[-20.5, +20.5]` | `11.60` | `[-24.0, +24.0]` | Plataforma principal de servicio |
| **Pasarela MLP-2 ↔ Elevador FSS** | `[-18.0, -20.5]` | `11.60` | `[-10.0, -6.0]` | Conecta borde oeste MLP con flanco este FSS |
| **Elevador Alternativa B (Adosado Este FSS)** | `[-17.6, -14.4]` | `0.80 / 11.60 / 42.00` | `[-10.0, -6.0]` | Cabina visible, libre de `FSS_Concrete_Foundation` (`maxX = -16` solo en `Z < 0` -> ajustar `X: [-15.8, -12.6]` o puente corto) |
| **Nivel C · Plataforma FSS** | `[-18.0, -13.0]` | `42.00` | `[-10.5, +4.5]` | Alineada con `FSS_Orbiter_Access_Arm` (`Y = 41.6..44.4`) |
