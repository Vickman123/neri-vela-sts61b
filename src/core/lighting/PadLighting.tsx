export function PadLighting() {
  return (
    <>
      <ambientLight intensity={0.45} color="#dce7f7" />
      <hemisphereLight args={['#c8dcff', '#2a3342', 0.65]} />
      <directionalLight
        position={[90, 140, -70]}
        intensity={2.1}
        color="#fff6e8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={10}
        shadow-camera-far={400}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-bias={-0.0005}
      />
    </>
  );
}
