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

      {/* Franjas arcoíris retro detrás del retrato */}
      <div
        className="absolute -left-24 top-16 h-24 w-[65%] -rotate-[22deg] opacity-80 sm:w-[52%]"
        style={{
          background:
            'linear-gradient(to bottom, #c84b31 0%, #c84b31 33%, #e09f3e 33%, #e09f3e 66%, #457b9d 66%, #457b9d 100%)',
          maskImage: 'linear-gradient(to right, rgba(0,0,0,0.95) 35%, transparent 92%)',
          WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0.95) 35%, transparent 92%)',
        }}
      />

      {/* Curvatura terrestre luminosa en la parte inferior */}
      <div
        className="absolute -bottom-[58vw] left-1/2 h-[72vw] w-[155vw] -translate-x-1/2 rounded-[50%] sm:-bottom-[62vw]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 10%, rgba(125, 211, 252, 0.38) 0%, rgba(30, 86, 160, 0.65) 12%, rgba(8, 22, 52, 0.96) 36%, #040914 68%)',
          boxShadow: '0 -6px 36px rgba(96, 165, 250, 0.32)',
        }}
      />

      {/* Marco vintage sutil */}
      <div className="absolute inset-2 rounded-lg border border-amber-100/15 sm:inset-3" />
    </div>
  );
}
