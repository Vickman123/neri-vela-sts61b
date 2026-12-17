# Evaluación de Alternativas del Elevador FSS — v18 (`V18_ELEVATOR_DESIGN.md`)

## Comparativa Técnica: Alternativa A vs. Alternativa B

| Criterio | Alternativa A: Integrado al núcleo `FSS_Elevator_And_Decks` | Alternativa B: Elevador industrial exterior adosado al flanco este de FSS (**Recomendada**) |
| :--- | :--- | :--- |
| **Viabilidad arquitectónica** | Requiere abrir vanos booleanos en Blender sobre `FSS_Elevator_And_Decks` y perforar `FSS_Concrete_Foundation` (`Y=0.8..4.4`) para llegar al suelo. | Se adosa limpiamente al flanco este de `FSS_Modular_Structure` (`X: -17.6..-14.4`), sin perforar cimientos ni destruir mallas existentes. |
| **Seguridad de recorrido** | Riesgo de z-fighting o huecos non-manifold si los cortes booleanos en Blender no se sanean manualmente. | Recorrido vertical recto, despejado y verificable entre `0.8 m`, `11.6 m` y `42.0 m`. |
| **Realismo visual** | Fiel al núcleo cerrado, pero el jugador ve poco del exterior mientras viaja. | Cabina industrial con malla/estructura metálica visible que permite apreciar la escala real de la torre FSS y del Atlantis durante el ascenso. |
| **Facilidad de interacción** | Puerta empotrada dentro de la torre modular. | Vestíbulo claro en los 3 niveles con puertas corredizas, panel luminoso de piso y máquina de estados de 9 etapas. |
| **Rendimiento WebGL / WebXR (Quest 3S)** | Incrementa polígonos y draw calls si se subdividen las paredes del núcleo FSS. | Mínimo impacto (`1` cabina instanciada/ligera + rieles guía, `~4–6` draw calls), 100% compatible con `72–90 FPS`. |

## Recomendación técnica
Se recomienda la **Alternativa B** (elevador industrial exterior adosado al flanco este de la FSS), complementada en Blender `v18` únicamente con el vano real en `MLP_Safety_Railings` y el puente de conexión limpio.
