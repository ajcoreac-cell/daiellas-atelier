import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { X, MessageCircle, Search, Lock } from 'lucide-react';
import { useContenido } from '../hooks/useContenido';
import BloquesDinamicos from './BloquesDinamicos';

export default function TiendaPublica({ productos, categorias, onAbrirAdmin }) {
  const { contenido } = useContenido();
  const [catActiva, setCatActiva] = useState('Todo');
  const [busqueda, setBusqueda] = useState('');
  const [productoSel, setProductoSel] = useState(null);
  const [bloques, setBloques] = useState([]);

  const whatsappNum = contenido.whatsapp_numero || '50589434113';

  // Cargar bloques modulares activos desde Supabase
  useEffect(() => {
    supabase
      .from('bloques_tienda')
      .select('*')
      .eq('activo', true)
      .order('orden', { ascending: true })
      .order('id', { ascending: true })
      .then(({ data }) => {
        if (data) setBloques(data);
      });
  }, []);

  const bloquesAntes = useMemo(
    () => bloques.filter((b) => b.ubicacion === 'antes_catalogo'),
    [bloques]
  );

  const bloquesDespues = useMemo(
    () => bloques.filter((b) => b.ubicacion === 'despues_catalogo'),
    [bloques]
  );

  // Categorías dinámicas desde Supabase (orden alfabético)
  const listaCategorias = useMemo(() => {
    const nombres = categorias
      .map((c) => c.nombre)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
    return ['Todo', ...nombres];
  }, [categorias]);

  // Solo productos visibles y con stock > 0
  const productosVisibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos
      .filter((p) => {
        const visible = p.visible_tienda !== false && Number(p.stock) > 0;
        if (!visible) return false;
        const coincideCat =
          catActiva === 'Todo' ||
          (p.categoria || '').trim().toLowerCase() === catActiva.toLowerCase();
        const coincideBusq =
          !q ||
          (p.nombre || '').toLowerCase().includes(q) ||
          (p.categoria || '').toLowerCase().includes(q) ||
          (p.color || '').toLowerCase().includes(q);
        return coincideCat && coincideBusq;
      })
      .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
  }, [productos, catActiva, busqueda]);

  const enlaceWhatsApp = (prod) => {
    const detalles = [
      prod.categoria && `Categoría: ${prod.categoria}`,
      prod.talla && `Talla: ${prod.talla}`,
      prod.color && `Color: ${prod.color}`,
      `Precio: C$ ${Number(prod.precio_venta || 0).toFixed(2)}`,
    ]
      .filter(Boolean)
      .join(' | ');

    const texto = `Hola, me interesa el producto "${prod.nombre}" (${detalles}). ¿Está disponible?`;
    return `https://wa.me/${whatsappNum}?text=${encodeURIComponent(texto)}`;
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] flex flex-col">
      {/* Barra superior elegante */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="font-serif text-2xl tracking-[0.22em] font-semibold text-stone-900">
              {contenido.marca_nombre || 'DAIELLAS'}
            </span>
            <span className="text-[10px] uppercase tracking-[0.28em] text-[#9A7B56]">
              {contenido.marca_subtitulo || 'Atelier & Boutique'}
            </span>
          </div>

          <button
            onClick={onAbrirAdmin}
            className="text-xs tracking-wider uppercase font-medium text-stone-500 hover:text-stone-900 flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-stone-200 hover:border-stone-400 transition"
          >
            <Lock className="w-3 h-3" /> Admin
          </button>
        </div>
      </header>

      {/* Portada Editorial (Hero) */}
      <section className="max-w-6xl mx-auto px-5 pt-14 pb-10 text-center">
        <p className="text-[11px] uppercase tracking-[0.35em] text-[#9A7B56] mb-3 font-medium">
          {contenido.hero_etiqueta || 'Colección Disponible'}
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-light tracking-tight text-stone-900 max-w-2xl mx-auto leading-tight">
          {contenido.hero_titulo || 'Piezas atemporales y accesorios seleccionados'}
        </h1>
        <p className="text-sm text-stone-500 max-w-lg mx-auto mt-4 leading-relaxed">
          {contenido.hero_descripcion ||
            'Explora nuestras prendas y accesorios disponibles para entrega inmediata. Toca cualquier pieza para consultar o realizar tu pedido por WhatsApp.'}
        </p>

        {/* Imagen opcional si el cliente subió una desde el panel */}
        {contenido.hero_imagen && (
          <img
            src={contenido.hero_imagen}
            alt={contenido.hero_titulo || 'Portada'}
            className="w-full max-w-3xl mx-auto mt-6 rounded-2xl object-cover max-h-80 border border-stone-200/70"
          />
        )}

        {/* Buscador minimalista */}
        <div className="max-w-sm mx-auto mt-7 relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={
              contenido.buscador_placeholder || 'Buscar prenda, accesorio o color...'
            }
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-full text-sm focus:outline-none focus:border-[#9A7B56] transition"
          />
        </div>
      </section>

      {/* Espacios modulares ANTES del catálogo */}
      <BloquesDinamicos bloques={bloquesAntes} />

      {/* Pestañas dinámicas de categorías */}
      <section className="max-w-6xl mx-auto px-5 mb-8">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {listaCategorias.map((cat) => {
            const activa = catActiva === cat;
            return (
              <button
                key={cat}
                onClick={() => setCatActiva(cat)}
                className={`px-5 py-2 rounded-full text-xs uppercase tracking-[0.15em] font-medium transition border ${
                  activa
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white text-stone-600 border-stone-200 hover:border-[#9A7B56] hover:text-stone-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Cuadrícula de productos */}
      <main className="max-w-6xl mx-auto px-5 pb-20 flex-1 w-full">
        {productosVisibles.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-9">
            {productosVisibles.map((p) => (
              <article
                key={p.id}
                onClick={() => setProductoSel(p)}
                className="group cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-white border border-stone-200/70 mb-3">
                  {p.imagen_url ? (
                    <img
                      src={p.imagen_url}
                      alt={p.nombre}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-300 bg-gradient-to-b from-stone-50 to-stone-100/80 px-4 text-center">
                      <span className="font-serif text-lg tracking-widest text-stone-400">
                        {contenido.marca_nombre || 'DAIELLAS'}
                      </span>
                      <span className="text-[10px] uppercase tracking-widest mt-1 text-stone-400">
                        {p.categoria || 'Pieza'}
                      </span>
                    </div>
                  )}
                  {Number(p.stock) === 1 && (
                    <span className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur-sm text-stone-800 text-[10px] uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full border border-stone-200">
                      Pieza única
                    </span>
                  )}
                </div>

                <div className="space-y-0.5 px-0.5">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A7B56] font-medium">
                    {p.categoria || 'Colección'}
                  </p>
                  <h2 className="font-serif text-base text-stone-900 truncate group-hover:text-[#9A7B56] transition">
                    {p.nombre}
                  </h2>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-sm font-semibold text-stone-900">
                      C$ {Number(p.precio_venta || 0).toFixed(2)}
                    </span>
                    {p.talla && (
                      <span className="text-[11px] text-stone-400">Talla {p.talla}</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-stone-200/70">
            <p className="font-serif text-xl text-stone-700">
              {contenido.vacio_titulo || 'No hay piezas disponibles en esta categoría'}
            </p>
            <p className="text-xs text-stone-400 mt-2">
              {contenido.vacio_subtitulo ||
                'Prueba seleccionando "Todo" o contáctanos para un diseño a medida.'}
            </p>
          </div>
        )}
      </main>

      {/* Espacios modulares DESPUÉS del catálogo */}
      <BloquesDinamicos bloques={bloquesDespues} />

      {/* Pie de página elegante */}
      <footer className="border-t border-stone-200 bg-white py-10 px-5 text-center space-y-3">
        <p className="font-serif text-lg tracking-[0.22em] text-stone-900">
          {contenido.marca_nombre || 'DAIELLAS'}
        </p>
        <p className="text-xs text-stone-500">
          {contenido.footer_texto ||
            '¿Buscas una prenda a tu medida o un accesorio especial?'}
        </p>
        <a
          href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(
            contenido.whatsapp_mensaje_general ||
              'Hola Daiellas, me gustaría consultar sobre una pieza o diseño a medida.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#9A7B56] hover:text-stone-900 transition"
        >
          <MessageCircle className="w-4 h-4" />{' '}
          {contenido.footer_boton_wa || 'Escribir por WhatsApp'}
        </a>
      </footer>

      {/* Modal de detalle del producto */}
      {productoSel && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setProductoSel(null)}
        >
          <div
            className="bg-white rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-stone-50 aspect-[3/4] md:aspect-auto md:h-full relative overflow-hidden">
              {productoSel.imagen_url ? (
                <img
                  src={productoSel.imagen_url}
                  alt={productoSel.nombre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-stone-300">
                  <span className="font-serif text-2xl tracking-[0.2em]">
                    {contenido.marca_nombre || 'DAIELLAS'}
                  </span>
                </div>
              )}
            </div>

            <div className="p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B56] font-semibold">
                    {productoSel.categoria || 'Colección'}
                  </span>
                  <button
                    onClick={() => setProductoSel(null)}
                    className="text-stone-400 hover:text-stone-900 p-1 -mr-1 -mt-1"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <h2 className="font-serif text-2xl text-stone-900 leading-snug">
                  {productoSel.nombre}
                </h2>
                <p className="text-2xl font-light text-stone-900 mt-2">
                  C$ {Number(productoSel.precio_venta || 0).toFixed(2)}
                </p>

                {productoSel.descripcion && (
                  <p className="text-sm text-stone-600 mt-4 leading-relaxed">
                    {productoSel.descripcion}
                  </p>
                )}

                <div className="mt-6 pt-5 border-t border-stone-100 space-y-2 text-xs text-stone-600">
                  {productoSel.talla && (
                    <div className="flex justify-between">
                      <span className="uppercase tracking-wider text-stone-400">Talla</span>
                      <span className="font-medium text-stone-900">{productoSel.talla}</span>
                    </div>
                  )}
                  {productoSel.color && (
                    <div className="flex justify-between">
                      <span className="uppercase tracking-wider text-stone-400">Color</span>
                      <span className="font-medium text-stone-900">{productoSel.color}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="uppercase tracking-wider text-stone-400">Disponibles</span>
                    <span className="font-medium text-emerald-700">
                      {productoSel.stock} en stock
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={enlaceWhatsApp(productoSel)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 w-full bg-stone-900 hover:bg-[#9A7B56] text-white py-3.5 rounded-full text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition"
              >
                <MessageCircle className="w-4 h-4" /> Pedir por WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
