/*
 * Hecho por Víctor Manuel Carreño Garavito
 * Proyecto: NERI VELA — STS-61-B (Experiencia Inmersiva WebXR)
 * Protección de autoría — Uso y reproducción no autorizada prohibida.
 */
/**
 * Capa A: Fondo espacial independiente (cielo azul marino, estrellas lentas,
 * franjas arcoíris vintage de los años 80, curvatura terrestre y desgaste sutil).
 */
export function CoverBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#050c1b]" aria-hidden="true">
      {/* Gradiente espacial azul marino */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,_#0f2447_0%,_#071226_55%,_#040914_100%)]" />

      {/* Campo estelar ligero con desplazamiento lento */}
      <div
        className="cover-stars-drift absolute -inset-6 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(1.5px 1.5px at 12% 18%, rgba(255,255,255,0.85) 50%, transparent 100%),' +
            'radial-gradient(1px 1px at 28% 42%, rgba(219,234,254,0.7) 50%, transparent 100%),' +
            'radial-gradient(1.5px 1.5px at 44% 14%, rgba(254,243,199,0.8) 50%, transparent 100%),' +
            'radial-gradient(1px 1px at 62% 24%, rgba(255,255,255,0.75) 50%, transparent 100%),' +
            'radial-gradient(2px 2px at 74% 16%, rgba(254,243,199,0.9) 50%, transparent 100%),' +
            'radial-gradient(1px 1px at 88% 36%, rgba(255,255,255,0.7) 50%, transparent 100%),' +
            'radial-gradient(1.5px 1.5px at 19% 68%, rgba(255,255,255,0.6) 50%, transparent 100%),' +
            'radial-gradient(1px 1px at 54% 48%, rgba(219,234,254,0.65) 50%, transparent 100%)',
          backgroundSize: '520px 360px',
        }}
      />

      {/* Franjas arcoíris retro integradas detrás del retrato de Neri Vela */}
      <div
        className="absolute -left-24 top-24 h-28 w-[72%] -rotate-[22deg] opacity-85 sm:w-[58%]"
        style={{
          background:
            'linear-gradient(to bottom, #c84b31 0%, #c84b31 33.3%, #e09f3e 33.3%, #e09f3e 66.6%, #457b9d 66.6%, #457b9d 100%)',
          maskImage: 'linear-gradient(to right, rgba(0,0,0,0.98) 40%, transparent 94%)',
          WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0.98) 40%, transparent 94%)',
        }}
      />

      {/* Curvatura terrestre luminosa integrada en la parte inferior */}
      <div
        className="absolute -bottom-[54vw] left-1/2 h-[72vw] w-[160vw] -translate-x-1/2 rounded-[50%] sm:-bottom-[59vw]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 10%, rgba(125, 211, 252, 0.44) 0%, rgba(30, 86, 160, 0.72) 14%, rgba(8, 22, 52, 0.96) 38%, #040914 70%)',
          boxShadow: '0 -8px 44px rgba(96, 165, 250, 0.36)',
        }}
      />

      {/* Marco vintage sutil */}
      <div className="absolute inset-2 rounded-lg border border-amber-100/15 sm:inset-3" />
    </div>
  );
}
