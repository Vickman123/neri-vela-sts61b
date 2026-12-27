/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { useAppStore } from '@/app/store';

const EXTERIOR_OCCLUDERS = [
  'Atlantis_Fuselage',
  'Atlantis_Delta_Wings',
  'Atlantis_Vertical_Stabilizer',
  'Atlantis_Wing_TPS_Belly',
  'Atlantis_Aft_HeatShield_And_BodyFlap',
  'V21_Atlantis_Interior_',
];

/**
 * Carga bajo demanda public/models/atlantis_interior_v01.glb al abrir la escotilla
 * o ingresar al Atlantis, gestiona la visibilidad del fuselaje exterior mientras el
 * usuario explora el interior y provee iluminación funcional del Middeck / Flight Deck.
 */
export function AtlantisInteriorLoader() {
  const { scene } = useThree();
  const boardingDoorOpen = useAppStore((s) => s.boardingDoorOpen);
  const insideAtlantisInterior = useAppStore((s) => s.insideAtlantisInterior);
  const setInteriorAssetStatus = useAppStore((s) => s.setInteriorAssetStatus);

  const rootGroupRef = useRef<THREE.Group | null>(null);
  const loadedSceneRef = useRef<THREE.Group | null>(null);
  const startedLoadRef = useRef(false);

  // Carga bajo demanda (una sola vez cuando se abre la escotilla o se solicita entrar)
  useEffect(() => {
    if ((!boardingDoorOpen && !insideAtlantisInterior) || startedLoadRef.current) {
      return;
    }

    startedLoadRef.current = true;
    setInteriorAssetStatus('loading');
    const loader = new GLTFLoader();
    loader.load(
      `${import.meta.env.BASE_URL}models/atlantis_interior_v01.glb`,
      (gltf) => {
        const model = gltf.scene;
        model.name = 'Atlantis_Interior_Root';
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = false;
            child.receiveShadow = true;
            if (child.material instanceof THREE.MeshStandardMaterial) {
              child.material.side = THREE.DoubleSide;
            }
          }
        });
        loadedSceneRef.current = model;
        if (rootGroupRef.current) {
          rootGroupRef.current.add(model);
        }
        setInteriorAssetStatus('loaded');
      },
      undefined,
      () => {
        startedLoadRef.current = false;
        setInteriorAssetStatus('error');
      }
    );
  }, [boardingDoorOpen, insideAtlantisInterior, setInteriorAssetStatus]);

  // Ocultar selectivamente superficies exteriores del Atlantis mientras se explora el interior
  useEffect(() => {
    const toggled: THREE.Object3D[] = [];
    scene.traverse((obj) => {
      if (obj.name === 'Atlantis_Interior_Root') return;
      if (EXTERIOR_OCCLUDERS.some((prefix) => obj.name.startsWith(prefix))) {
        obj.visible = !insideAtlantisInterior;
        toggled.push(obj);
      }
    });
    return () => {
      for (let i = 0; i < toggled.length; i++) {
        toggled[i].visible = true;
      }
    };
  }, [insideAtlantisInterior, scene]);

  return (
    <group ref={rootGroupRef} visible={insideAtlantisInterior}>
      {/* Iluminación interior eficiente para Middeck, Flight Deck y Airlock (Quest 3S friendly) */}
      <pointLight position={[0, 43.9, 4.75]} intensity={5.0} distance={8} decay={2} color="#fff7ed" />
      <pointLight position={[0, 46.1, 4.85]} intensity={5.0} distance={8} decay={2} color="#f8fafc" />
    </group>
  );
}
