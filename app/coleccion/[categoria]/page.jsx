'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { useContenido } from '@/lib/useContenido';
import { ArrowLeft, SlidersHorizontal, ArrowUpDown, MessageCircle } from 'lucide-react';

export default function ColeccionPage() {
  const params = useParams();
  const categoriaRaw = params?.categoria ? decodeURIComponent(params.categoria) : 'todas';
  const esTodas = categoriaRaw.toLowerCase() === 'todas';

  const { contenido } = useContenido();
  const nombreTienda = contenido?.tienda_nombre || 'DAIELLAS';
  const whatsappNumero = (contenido?.whatsapp_numero || '50500000000').replace(/\D/g, '');

  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [orden, setOrden] = useState('recientes');
  const [filtroCat, setFiltroCat] = useState(esTodas ? 'todas' : categoriaRaw);
  const [mostrarFiltros, setMostrarFiltros] = useState(false);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      const { data } = await supabase
        .from('productos_venta')
        .select('*')
        .neq('visible_tienda', false);

      const soloArticulos = (data || []).filter(
        (p) => (p.categoria || '').toLowerCase() !== 'servicio'
      );
      setProductos(soloArticulos);
      setCargando(false);
    };
    cargar();
  }, []);

  const categoriasDisponibles = useMemo(() => {
    const set = new Set(productos.map((p) => p.categoria).filter(Boolean));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
  }, [productos]);

  const productosFiltrados = useMemo(() => {
    let lista = [...productos];

    if (filtroCat !== 'todas') {
      lista = lista.filter(
        (p) => (p.categoria || '').toLowerCase() === filtroCat.toLowerCase()
      );
    }

    if (orden === 'precio_asc') {
      lista.sort((a, b) => (Number(a.precio_venta) || 0) - (Number(b.precio_venta) || 0));
    } else if (orden === 'precio_desc') {
      lista.sort((a, b) => (Number(b.precio_venta) || 0) - (Number(a.precio_venta) || 0));
    } else if (orden === 'nombre') {
      lista.sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));
    }

    return lista;
  }, [productos, filtroCat, orden]);

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col">
      {/* Header minimalista */}
      <header className="sticky top-0 z-40 bg-[#faf8f5]/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-stone-700 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Volver
          </Link>
          <Link
            href="/"
            className="font-serif text-lg sm:text-xl tracking-[0.22em] font-semibold"
          >
            {nombreTienda}
          </Link>
          <a
            href={`https://wa.me/${whatsappNumero}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-stone-800 hover:text-emerald-700"
            aria-label="WhatsApp"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
          </a>
        </div>
      </header>

      {/* Título editorial */}
      <section className="max-w-7xl w-full mx-auto px-4 pt-10 pb-6 text-center">
        <p className="text-[10px] uppercase tracking-[0.24em] text-[#9A7B56]">
          La Colección
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-normal mt-1 capitalize">
          {filtroCat === 'todas' ? 'Todas las piezas' : filtroCat}
        </h1>
        <p className="text-xs text-stone-500 mt-2">
          {productosFiltrados.length}{' '}
          {productosFiltrados.length === 1 ? 'pieza disponible' : 'piezas disponibles'}
        </p>
      </section>

      {/* Barra doble: FILTRAR | ORDENAR POR */}
      <div className="border-y border-stone-200 bg-[#faf8f5]">
        <div className="max-w-7xl mx-auto grid grid-cols-2 divide-x divide-stone-200">
          <button
            type="button"
            onClick={() => setMostrarFiltros((prev) => !prev)}
            className="py-3.5 text-[11px] uppercase tracking-[0.18em] flex items-center justify-center gap-2 hover:bg-stone-100/70 transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} /> Filtrar
          </button>

          <div className="relative flex items-center justify-center">
            <ArrowUpDown className="w-3.5 h-3.5 mr-1.5 text-stone-600" strokeWidth={1.5} />
            <select
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
              className="py-3.5 bg-transparent text-[11px] uppercase tracking-[0.18em] focus:outline-none cursor-pointer"
            >
              <option value="recientes">Ordenar: Recientes</option>
              <option value="precio_asc">Precio: Menor a mayor</option>
              <option value="precio_desc">Precio: Mayor a menor</option>
              <option value="nombre">Nombre: A–Z</option>
            </select>
          </div>
        </div>

        {/* Panel de categorías */}
        {mostrarFiltros && (
          <div className="max-w-7xl mx-auto px-4 py-4 border-t border-stone-200 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFiltroCat('todas');
                setMostrarFiltros(false);
              }}
              className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] border transition ${
                filtroCat === 'todas'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-300'
              }`}
            >
              Ver todo
            </button>
            {categoriasDisponibles.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setFiltroCat(cat);
                  setMostrarFiltros(false);
                }}
                className={`px-4 py-1.5 text-[11px] uppercase tracking-[0.16em] border transition ${
                  filtroCat.toLowerCase() === cat.toLowerCase()
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white text-stone-700 border-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cuadrícula limpia */}
      <main className="max-w-7xl w-full mx-auto px-4 py-10 flex-1">
        {cargando ? (
          <p className="text-center text-xs uppercase tracking-widest text-stone-500 py-20">
            Cargando colección...
          </p>
        ) : productosFiltrados.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10">
            {productosFiltrados.map((p) => (
              <Link key={p.id} href={`/producto/${p.id}`} className="group block">
                <div className="aspect-[3/4] bg-stone-100 overflow-hidden">
                  {p.imagen_url ? (
                    <img
                      src={p.imagen_url}
                      alt={p.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                      Sin imagen
                    </div>
                  )}
                </div>
                <div className="pt-3 text-center">
                  <h2 className="text-xs uppercase tracking-[0.14em] text-stone-900 truncate">
                    {p.nombre}
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    C$ {Number(p.precio_venta || 0).toFixed(2)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-stone-500 py-20">
            No hay piezas disponibles en esta categoría por el momento.
          </p>
        )}
      </main>
    </div>
  );
}
