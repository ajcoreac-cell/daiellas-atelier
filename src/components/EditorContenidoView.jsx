import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { Save, Loader2, Upload, CheckCircle2, Trash2 } from 'lucide-react';

export default function EditorContenidoView() {
  const [campos, setCampos] = useState([]);
  const [valores, setValores] = useState({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoClave, setSubiendoClave] = useState(null);
  const [guardadoOk, setGuardadoOk] = useState(false);

  const cargar = async () => {
    setCargando(true);
    const { data, error } = await supabase
      .from('config_contenido')
      .select('*')
      .order('seccion', { ascending: true })
      .order('orden', { ascending: true });

    if (!error && data) {
      setCampos(data);
      const map = {};
      data.forEach((c) => {
        map[c.clave] = c.valor ?? '';
      });
      setValores(map);
    }
    setCargando(false);
  };

  useEffect(() => {
    cargar();
  }, []);

  const secciones = useMemo(() => {
    const grupos = {};
    campos.forEach((c) => {
      if (!grupos[c.seccion]) grupos[c.seccion] = [];
      grupos[c.seccion].push(c);
    });
    return Object.entries(grupos);
  }, [campos]);

  const handleChange = (clave, val) => {
    setGuardadoOk(false);
    setValores((prev) => ({ ...prev, [clave]: val }));
  };

  const subirImagen = async (clave, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoClave(clave);
    setGuardadoOk(false);
    const ext = file.name.split('.').pop();
    const ruta = `contenido/${clave}_${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from('productos')
      .upload(ruta, file, { upsert: true });

    if (error) {
      alert('Error al subir imagen: ' + error.message);
      setSubiendoClave(null);
      return;
    }

    const { data } = supabase.storage.from('productos').getPublicUrl(ruta);
    setValores((prev) => ({ ...prev, [clave]: data.publicUrl }));
    setSubiendoClave(null);
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setGuardadoOk(false);

    const ahora = new Date().toISOString();
    const actualizaciones = campos.map((c) => ({
      clave: c.clave,
      valor: valores[c.clave] ?? '',
      tipo: c.tipo,
      seccion: c.seccion,
      etiqueta: c.etiqueta,
      orden: c.orden ?? 0,
      actualizado_en: ahora,
    }));

    const { error } = await supabase
      .from('config_contenido')
      .upsert(actualizaciones, { onConflict: 'clave' });

    setGuardando(false);
    if (error) {
      alert('Error al guardar cambios: ' + error.message);
      return;
    }
    setGuardadoOk(true);
    setTimeout(() => setGuardadoOk(false), 4000);
  };

  if (cargando) {
    return (
      <div className="flex items-center gap-2 text-sm text-stone-500 py-10">
        <Loader2 className="w-4 h-4 animate-spin" /> Cargando textos de la tienda...
      </div>
    );
  }

  return (
    <form onSubmit={guardarCambios} className="space-y-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Textos e Imágenes</h2>
          <p className="text-xs text-stone-500">
            Edita el contenido visible en la tienda pública sin cambiar el diseño
          </p>
        </div>

        <button
          type="submit"
          disabled={guardando}
          className="bg-stone-900 hover:bg-stone-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
        >
          {guardando ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Guardar cambios
        </button>
      </div>

      {guardadoOk && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Cambios guardados. Ya se reflejan en la tienda pública.
        </div>
      )}

      {secciones.map(([nombreSeccion, lista]) => (
        <section
          key={nombreSeccion}
          className="bg-white rounded-2xl border border-stone-200 p-4 md:p-5 space-y-4 shadow-sm"
        >
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9A7B56] border-b border-stone-100 pb-2">
            {nombreSeccion}
          </h3>

          <div className="space-y-4">
            {lista.map((campo) => (
              <div key={campo.clave} className="space-y-1.5">
                <label className="block text-sm font-medium text-stone-800">
                  {campo.etiqueta}
                </label>

                {campo.tipo === 'texto' && (
                  <input
                    type="text"
                    value={valores[campo.clave] ?? ''}
                    onChange={(e) => handleChange(campo.clave, e.target.value)}
                    className="w-full px-3 py-2.5 border border-stone-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-800"
                  />
                )}

                {campo.tipo === 'texto_largo' && (
                  <textarea
                    rows={3}
                    value={valores[campo.clave] ?? ''}
                    onChange={(e) => handleChange(campo.clave, e.target.value)}
                    className="w-full px-3 py-2.5 border border-stone-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-800 resize-y"
                  />
                )}

                {campo.tipo === 'imagen' && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {valores[campo.clave] ? (
                      <img
                        src={valores[campo.clave]}
                        alt={campo.etiqueta}
                        className="w-20 h-20 object-cover rounded-xl border border-stone-200"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-xl border border-dashed border-stone-300 bg-stone-50 flex items-center justify-center text-[10px] text-stone-400 text-center px-1">
                        Sin imagen
                      </div>
                    )}

                    <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition">
                      {subiendoClave === campo.clave ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      {subiendoClave === campo.clave
                        ? 'Subiendo...'
                        : valores[campo.clave]
                        ? 'Reemplazar imagen'
                        : 'Subir imagen'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => subirImagen(campo.clave, e)}
                        className="hidden"
                      />
                    </label>

                    {valores[campo.clave] && (
                      <button
                        type="button"
                        onClick={() => handleChange(campo.clave, '')}
                        className="text-xs text-red-600 hover:underline flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Quitar
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </form>
  );
}
