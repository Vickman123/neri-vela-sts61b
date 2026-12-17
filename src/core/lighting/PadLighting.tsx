/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useAppStore } from '@/app/store';

export function PadLighting() {
  const { gl, scene } = useThree();
  const xrSessionActive = useAppStore((s) => s.xrSessionActive);
  const graphicsProfile = useAppStore((s) => s.graphicsProfile);
  const isQuestProfile = xrSessionActive || graphicsProfile === 'quest3s';

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = isQuestProfile ? 0.65 : 0.72;

    return () => {
      scene.environment = null;
      envTarget.dispose();
      roomEnv.dispose();
      pmremGenerator.dispose();
    };
  }, [gl, scene, isQuestProfile]);

  return (
    <>
      <ambientLight intensity={0.22} color="#dce8fa" />
      <hemisphereLight args={['#cfe4ff', '#5d6659', 0.78]} />
      <directionalLight
        position={[95, 115, 85]}
        intensity={2.35}
        color="#fff5e4"
        castShadow={!isQuestProfile}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={420}
        shadow-camera-left={-110}
        shadow-camera-right={110}
        shadow-camera-top={110}
        shadow-camera-bottom={-110}
        shadow-bias={-0.00035}
        shadow-normalBias={0.02}
      />
    </>
  );
}
