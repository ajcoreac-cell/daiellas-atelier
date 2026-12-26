import React from 'react';

export default function BloquesDinamicos({ bloques }) {
  if (!bloques || bloques.length === 0) return null;

  return (
    <div className="max-w-6xl mx-auto px-5 space-y-10 my-10">
      {bloques.map((b) => {
        if (b.tipo_diseno === 'banner') {
          return (
            <section
              key={b.id}
              className="relative overflow-hidden rounded-3xl bg-stone-900 text-white p-8 md:p-12 text-center"
            >
              {b.imagen_url && (
                <img
                  src={b.imagen_url}
                  alt={b.titulo}
                  className="absolute inset-0 w-full h-full object-cover opacity-35"
                />
              )}
              <div className="relative z-10 max-w-2xl mx-auto space-y-3">
                {b.subtitulo && (
                  <p className="text-[10px] uppercase tracking-[0.3em] text-[#C8AE8B] font-semibold">
                    {b.subtitulo}
                  </p>
                )}
                <h2 className="font-serif text-3xl md:text-4xl font-light">{b.titulo}</h2>
                {b.contenido && (
                  <p className="text-sm text-stone-200 leading-relaxed">{b.contenido}</p>
                )}
                {b.texto_boton && b.enlace_boton && (
                  <a
                    href={b.enlace_boton}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-3 bg-white text-stone-900 hover:bg-[#C8AE8B] hover:text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition"
                  >
                    {b.texto_boton}
                  </a>
                )}
              </div>
            </section>
          );
        }

        if (b.tipo_diseno === 'imagen_texto' && b.imagen_url) {
          return (
            <section
              key={b.id}
              className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden grid grid-cols-1 md:grid-cols-2 items-center"
            >
              <div className="aspect-[4/3] md:aspect-auto md:h-full bg-stone-50 overflow-hidden">
                <img
                  src={b.imagen_url}
                  alt={b.titulo}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 md:p-10 space-y-3">
                {b.subtitulo && (
                  <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A7B56] font-semibold">
                    {b.subtitulo}
                  </p>
                )}
                <h2 className="font-serif text-2xl md:text-3xl text-stone-900">{b.titulo}</h2>
                {b.contenido && (
                  <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                    {b.contenido}
                  </p>
                )}
                {b.texto_boton && b.enlace_boton && (
                  <a
                    href={b.enlace_boton}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 bg-stone-900 hover:bg-[#9A7B56] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition"
                  >
                    {b.texto_boton}
                  </a>
                )}
              </div>
            </section>
          );
        }

        return (
          <section
            key={b.id}
            className="bg-white rounded-3xl border border-stone-200/80 p-8 md:p-10 text-center max-w-3xl mx-auto space-y-3"
          >
            {b.subtitulo && (
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A7B56] font-semibold">
                {b.subtitulo}
              </p>
            )}
            <h2 className="font-serif text-2xl md:text-3xl text-stone-900">{b.titulo}</h2>
            {b.contenido && (
              <p className="text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                {b.contenido}
              </p>
            )}
            {b.texto_boton && b.enlace_boton && (
              <a
                href={b.enlace_boton}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 bg-stone-900 hover:bg-[#9A7B56] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition"
              >
                {b.texto_boton}
              </a>
            )}
          </section>
        );
      })}
    </div>
  );
}
