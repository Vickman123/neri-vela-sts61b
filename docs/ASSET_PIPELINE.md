# Pipeline de Activos 3D — Blender a WebXR

## Modelo principal esperado

- **Archivo fuente Blender (fuera de Git):** `neri_vela_sts61b_v17.blend`
- **Exportación GLB (activo independiente):** `public/models/neri_vela_sts61b_v17_final_test.glb`

## Reglas de integridad

1. **Sin alteración en tiempo de carga:** `LaunchComplexModel.tsx` monta `<primitive object={modelScene} />` directamente tal como fue exportado desde Blender, preservando materiales PBR, UVs, atlas de insignias (`Mat_Atlantis_Decals` con `alphaMode: MASK`) y escala métrica `1:1`.
2. **Exclusión en Git:** Los archivos `*.blend*` y `public/models/*.glb` están excluidos en `.gitignore` para mantener el repositorio ligero y versionar únicamente código fuente, configuración y documentación.
3. **Cómo incorporar el GLB localmente:**
   ```bash
   cp /ruta/al/archivo/neri_vela_sts61b_v17_final_test.glb public/models/
   ```
   Al recargar la aplicación (`npm run dev`), `useLaunchComplexAsset` detectará el binario y lo cargará automáticamente.
