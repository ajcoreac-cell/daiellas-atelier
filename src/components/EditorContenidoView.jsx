import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import {
  Save,
  Loader2,
  Upload,
  CheckCircle2,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

const BLOQUE_VACIO = {
  titulo: '',
  subtitulo: '',
  contenido: '',
  imagen_url: '',
  texto_boton: '',
  enlace_boton: '',
  ubicacion: 'despues_catalogo',
  tipo_diseno: 'imagen_texto',
  activo: true,
};

export default function EditorContenidoView() {
  const [pestana, setPestana] = useState('bloques'); // 'bloques' o 'textos'

  // Estado para textos fijos (config_contenido)
  const [campos, setCampos] = useState([]);
  const [valores, setValores] = useState({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [subiendoClave, setSubiendoClave] = useState(null);
  const [guardadoOk, setGuardadoOk] = useState(false);

  // Estado para espacios nuevos (bloques_tienda)
  const [bloques, setBloques] = useState([]);
  const [nuevoBloque, setNuevoBloque] = useState(BLOQUE_VACIO);
  const [mostrarFormBloque, setMostrarFormBloque] = useState(false);
  const [subiendoBloqueImg, setSubiendoBloqueImg] = useState(false);
  const [guardandoBloque, setGuardandoBloque] = useState(false);

  const cargarTodo = async () => {
    setCargando(true);
    const [cRes, bRes] = await Promise.all([
      supabase
        .from('config_contenido')
        .select('*')
        .order('seccion', { ascending: true })
        .order('orden', { ascending: true }),
      supabase
        .from('bloques_tienda')
        .select('*')
        .order('orden', { ascending: true })
        .order('id', { ascending: true }),
    ]);

    if (!cRes.error && cRes.data) {
      setCampos(cRes.data);
      const map = {};
      cRes.data.forEach((c) => {
        map[c.clave] = c.valor ?? '';
      });
      setValores(map);
    }
    if (!bRes.error && bRes.data) {
      setBloques(bRes.data);
    }
    setCargando(false);
  };

  useEffect(() => {
    cargarTodo();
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

  const subirImagenCampo = async (clave, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendoClave(clave);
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

  const guardarTextos = async (e) => {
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

  // Funciones para bloques dinámicos
  const subirImagenBloque = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubiendoBloqueImg(true);
    const ext = file.name.split('.').pop();
    const ruta = `bloques/bloque_${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('productos')
      .upload(ruta, file, { upsert: true });

    if (error) {
      alert('Error al subir imagen: ' + error.message);
      setSubiendoBloqueImg(false);
      return;
    }
    const { data } = supabase.storage.from('productos').getPublicUrl(ruta);
    setNuevoBloque((prev) => ({ ...prev, imagen_url: data.publicUrl }));
    setSubiendoBloqueImg(false);
  };

  const crearBloque = async (e) => {
    e.preventDefault();
    if (!nuevoBloque.titulo.trim()) return;
    setGuardandoBloque(true);
    const maxOrden = bloques.reduce((m, b) => Math.max(m, b.orden || 0), 0);

    const { error } = await supabase.from('bloques_tienda').insert([
      {
        ...nuevoBloque,
        titulo: nuevoBloque.titulo.trim(),
        orden: maxOrden + 1,
      },
    ]);
    setGuardandoBloque(false);
    if (error) {
      alert('Error al crear el espacio: ' + error.message);
      return;
    }
    setNuevoBloque(BLOQUE_VACIO);
    setMostrarFormBloque(false);
    cargarTodo();
  };

  const toggleActivo = async (b) => {
    await supabase.from('bloques_tienda').update({ activo: !b.activo }).eq('id', b.id);
    cargarTodo();
  };

  const eliminarBloque = async (id) => {
    if (!window.confirm('¿Eliminar este espacio de la tienda?')) return;
    await supabase.from('bloques_tienda').delete().eq('id', id);
    cargarTodo();
  };

  const moverBloque = async (idx, dir) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= bloques.length) return;
    const actual = bloques[idx];
    const otro = bloques[targetIdx];
    await Promise.all([
      supabase.from('bloques_tienda').update({ orden: otro.orden }).eq('id', actual.id),
      supabase.from('bloques_tienda').update({ orden: actual.orden }).eq('id', otro.id),
    ]);
    cargarTodo();
  };

  if (cargando) {
    return (
      <div className="flex items-center gap-2 text-sm text-stone-500 py-10">
        <Loader2 className="w-4 h-4 animate-spin" /> Cargando editor de la tienda...
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20">
      <div>
        <h2 className="text-2xl font-serif font-bold">Editor de la Tienda</h2>
        <p className="text-xs text-stone-500">
          Añade nuevos espacios modulares o edita los textos fijos sin tocar código
        </p>
      </div>

      {/* Selector de pestañas */}
      <div className="flex gap-2 border-b border-stone-200 pb-3">
        <button
          onClick={() => setPestana('bloques')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            pestana === 'bloques'
              ? 'bg-stone-900 text-white'
              : 'bg-white border border-stone-200 text-stone-700'
          }`}
        >
          Espacios / Secciones ({bloques.length})
        </button>
        <button
          onClick={() => setPestana('textos')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            pestana === 'textos'
              ? 'bg-stone-900 text-white'
              : 'bg-white border border-stone-200 text-stone-700'
          }`}
        >
          Textos Fijos
        </button>
      </div>

      {/* PESTAÑA 1: BLOQUES MODULARES */}
      {pestana === 'bloques' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              onClick={() => setMostrarFormBloque(!mostrarFormBloque)}
              className="bg-stone-900 hover:bg-stone-800 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {mostrarFormBloque ? 'Cerrar formulario' : 'Añadir nuevo espacio'}
            </button>
          </div>

          {mostrarFormBloque && (
            <form
              onSubmit={crearBloque}
              className="bg-white rounded-2xl border-2 border-stone-200 p-5 space-y-3 shadow-sm"
            >
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Nuevo espacio en la web
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Título (ej. Nueva Colección de Verano)"
                  value={nuevoBloque.titulo}
                  onChange={(e) => setNuevoBloque({ ...nuevoBloque, titulo: e.target.value })}
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
                <input
                  placeholder="Subtítulo / Etiqueta corta (opcional)"
                  value={nuevoBloque.subtitulo}
                  onChange={(e) => setNuevoBloque({ ...nuevoBloque, subtitulo: e.target.value })}
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
                <select
                  value={nuevoBloque.ubicacion}
                  onChange={(e) => setNuevoBloque({ ...nuevoBloque, ubicacion: e.target.value })}
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                >
                  <option value="antes_catalogo">Mostrar ANTES del catálogo</option>
                  <option value="despues_catalogo">Mostrar DESPUÉS del catálogo</option>
                </select>
                <select
                  value={nuevoBloque.tipo_diseno}
                  onChange={(e) => setNuevoBloque({ ...nuevoBloque, tipo_diseno: e.target.value })}
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                >
                  <option value="imagen_texto">Estilo: Imagen + Texto</option>
                  <option value="banner">Estilo: Banner oscuro elegante</option>
                  <option value="texto_centrado">Estilo: Solo texto centrado</option>
                </select>
              </div>

              <textarea
                rows={3}
                placeholder="Texto o descripción del espacio..."
                value={nuevoBloque.contenido}
                onChange={(e) => setNuevoBloque({ ...nuevoBloque, contenido: e.target.value })}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  placeholder="Texto del botón (opcional, ej. Ver más)"
                  value={nuevoBloque.texto_boton}
                  onChange={(e) => setNuevoBloque({ ...nuevoBloque, texto_boton: e.target.value })}
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
                <input
                  placeholder="Enlace del botón (ej. https://wa.me/50589434113)"
                  value={nuevoBloque.enlace_boton}
                  onChange={(e) => setNuevoBloque({ ...nuevoBloque, enlace_boton: e.target.value })}
                  className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5">
                  {subiendoBloqueImg ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" />
                  )}
                  {subiendoBloqueImg ? 'Subiendo...' : nuevoBloque.imagen_url ? 'Cambiar foto' : 'Subir foto (opcional)'}
                  <input type="file" accept="image/*" onChange={subirImagenBloque} className="hidden" />
                </label>
                {nuevoBloque.imagen_url && (
                  <img
                    src={nuevoBloque.imagen_url}
                    alt="Vista previa"
                    className="w-12 h-12 object-cover rounded-lg border border-stone-200"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={guardandoBloque}
                className="w-full bg-emerald-700 hover:bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
              >
                {guardandoBloque && <Loader2 className="w-4 h-4 animate-spin" />}
                Publicar espacio en la tienda
              </button>
            </form>
          )}

          {bloques.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
              Aún no has creado espacios adicionales. Toca <strong>&ldquo;Añadir nuevo espacio&rdquo;</strong> para agregar un banner, sección informativa o promoción.
            </div>
          ) : (
            <div className="space-y-2.5">
              {bloques.map((b, idx) => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {b.imagen_url && (
                      <img
                        src={b.imagen_url}
                        alt={b.titulo}
                        className="w-12 h-12 rounded-lg object-cover border border-stone-200 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900 text-sm truncate">
                        {b.titulo}
                        {!b.activo && (
                          <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
                            Oculto
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {b.ubicacion === 'antes_catalogo' ? 'Antes del catálogo' : 'Después del catálogo'} ·{' '}
                        {b.tipo_diseno === 'banner'
                          ? 'Banner'
                          : b.tipo_diseno === 'imagen_texto'
                          ? 'Imagen + Texto'
                          : 'Solo texto'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => moverBloque(idx, -1)}
                      disabled={idx === 0}
                      title="Subir"
                      className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moverBloque(idx, 1)}
                      disabled={idx === bloques.length - 1}
                      title="Bajar"
                      className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 disabled:opacity-30"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleActivo(b)}
                      title={b.activo ? 'Ocultar' : 'Mostrar'}
                      className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                    >
                      {b.activo ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => eliminarBloque(b.id)}
                      title="Eliminar"
                      className="p-1.5 rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PESTAÑA 2: TEXTOS FIJOS */}
      {pestana === 'textos' && (
        <form onSubmit={guardarTextos} className="space-y-5">
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={guardando}
              className="bg-stone-900 hover:bg-stone-800 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
            >
              {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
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
                        <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5">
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
                            onChange={(e) => subirImagenCampo(campo.clave, e)}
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
      )}
    </div>
  );
}
