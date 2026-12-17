/**
 * Entorno base de referencia espacial (cielo, niebla atmosférica y plano de referencia).
 * No sustituye ni genera geometría falsa del transbordador cuando falta el GLB.
 */
export function PadEnvironment() {
  return (
    <group name="Pad_Environment">
      <color attach="background" args={['#09111f']} />
      <fog attach="fog" args={['#09111f', 180, 750]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[1200, 1200]} />
        <meshStandardMaterial color="#111a2b" roughness={0.95} metalness={0.0} />
      </mesh>

      <gridHelper args={[240, 24, '#1e3a5f', '#13233a']} position={[0, 0.01, 0]} />
    </group>
  );
}
