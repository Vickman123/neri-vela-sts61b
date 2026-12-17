# Diseño Arquitectónico Propuesto — v18 (`V18_ARCHITECTURAL_DESIGN.md`)

## 1. Escalera Industrial Nivel A (`0.8 m`) ↔ Nivel B (`11.6 m`)

- **Ubicación recomendada (sin intersecciones):** Flanco **este despejado de MLP-2** (`X: [+20.5, +26.2]`, `Z_threejs: [-8.0, +8.0]`) o **flanco oeste despejado** (`X: [-25.5, -20.5]`, `Z_threejs: [2.0, 14.5]`, entre `FSS_Concrete_Foundation` y `RSS_Support_Tower_And_Bogies`).
- **Componentes arquitectónicos:**
  - **Tramo 1:** `Y = 0.8 m → 6.2 m`, inclinación `~32°`, vigas zancas metálicas, peldaños de rejilla antideslizante y pasamanos tubulares a `1.05 m`.
  - **Descanso intermedio (`Y = 6.2 m`):** Plataforma de acero soportada por 4 columnas ancladas al `Pad_Concrete_Apron`.
  - **Tramo 2:** `Y = 6.2 m → 11.6 m`, desembarcando en una plataforma de llegada conectada a una **abertura real en `MLP_Safety_Railings`**.

## 2. Desembarco y Continuidad hacia los 3 Niveles

- **Nivel A (`Y = 0.8 m`):** Recorrido libre por el apron, acceso a base de escalera y acceso al elevador (si se elige Alternativa B o pasarela de acceso desde `0.8 m` sobre el cimiento).
- **Nivel B (`Y = 11.6 m`):** Cubierta completa de `MLP-2`, rodeando `TSM`, `Hold-Down Posts` y bases de `SRB`/`Atlantis`, conectando por pasarela oeste al vestíbulo del elevador FSS.
- **Nivel C (`Y = 42.0 m`):** Plataforma de servicio FSS conectada al desembarco del elevador y alineada con `FSS_Orbiter_Access_Arm` y `FSS_White_Room`.

## 3. Integración con los 6 Capítulos Narrativos

1. *La puerta al espacio* (Nivel A · frente a MLP-2)
2. *La ingeniería del lanzamiento* (Ascenso A → B y cubierta MLP-2)
3. *La torre de servicio* (Pasarela y elevador FSS B → C)
4. *El camino de la tripulación* (Nivel C · `Orbiter Access Arm` y `White Room`)
5. *México en el espacio* (Nivel C · punto preparado para el modelo 3D de Rodolfo Neri Vela)
6. *Rumbo a la órbita* (Mirador superior y panorámica LC-39A)
