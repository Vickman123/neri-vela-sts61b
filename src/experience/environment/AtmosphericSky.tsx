/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useMemo, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { EnvironmentConfig } from './environmentConfig';

export interface AtmosphericSkyProps {
  config: EnvironmentConfig;
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uSunDirection;
  uniform float uIntensity;
  varying vec3 vWorldDirection;

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float h = clamp(dir.y, 0.0, 1.0);

    // Gradiente vertical suave: horizonte luminoso -> azul medio -> cenit profundo
    float horizonMix = smoothstep(0.0, 0.28, h);
    float zenithMix = smoothstep(0.22, 0.85, h);

    vec3 sky = mix(uHorizonColor, uMidColor, horizonMix);
    sky = mix(sky, uZenithColor, zenithMix);

    // Brillo solar sutil y natural sin sobreexposición
    float sunAmt = max(dot(dir, normalize(uSunDirection)), 0.0);
    vec3 sunGlow = vec3(1.0, 0.96, 0.88) * (pow(sunAmt, 16.0) * 0.14 + pow(sunAmt, 180.0) * 0.35);

    vec3 finalColor = (sky + sunGlow) * uIntensity;
    gl_FragColor = vec4(finalColor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Domo atmosférico procedural de bajo costo (1 draw call) para día despejado en KSC.
 */
export function AtmosphericSky({ config }: AtmosphericSkyProps) {
  const { scene } = useThree();

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color(config.skyZenithColor) },
        uMidColor: { value: new THREE.Color(config.skyMidColor) },
        uHorizonColor: { value: new THREE.Color(config.skyHorizonColor) },
        uSunDirection: { value: new THREE.Vector3(85, 130, 95).normalize() },
        uIntensity: { value: config.skyIntensity },
      },
    });
  }, []);

  useEffect(() => {
    material.uniforms.uZenithColor.value.set(config.skyZenithColor);
    material.uniforms.uMidColor.value.set(config.skyMidColor);
    material.uniforms.uHorizonColor.value.set(config.skyHorizonColor);
    material.uniforms.uIntensity.value = config.skyIntensity;
    scene.background = new THREE.Color(config.skyHorizonColor);
    scene.fog = new THREE.Fog(config.skyHorizonColor, 420, 1280);
  }, [config, material, scene]);

  useEffect(() => {
    return () => {
      scene.fog = null;
      material.dispose();
    };
  }, [material, scene]);

  return (
    <mesh name="KSC_Atmospheric_Sky" material={material} frustumCulled={false}>
      <sphereGeometry args={[950, 32, 16]} />
    </mesh>
  );
}
