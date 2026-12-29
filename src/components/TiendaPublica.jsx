'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Menu,
  Search,
  X,
  Lock,
  MessageCircle,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { useContenido } from '@/lib/useContenido';

export default function TiendaPublica({
  productos = [],
  categorias = [],
  onAbrirAdmin,
}) {
  const { contenido } = useContenido();

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [coleccionDesplegada, setColeccionDesplegada] = useState(true);
  const [buscadorAbierto, setBuscadorAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [ayudaAbierta, setAyudaAbierta] = useState(false);

  // Datos y textos editables desde Supabase (config_contenido)
  const nombreTienda = contenido?.tienda_nombre || 'DAIELLAS';
  const subtituloTienda = contenido?.tienda_subtitulo || 'ATELIER & BOUTIQUE';
  const whatsappNumero = (contenido?.whatsapp_numero || '50500000000').replace(/\D/g, '');

  const heroImagen = contenido?.hero_imagen || '';
  const heroEtiqueta = contenido?.hero_etiqueta || 'NUEVA COLECCIÓN';
  const heroTitulo =
    contenido?.hero_titulo || 'Piezas atemporales hechas con intención';
  const heroBoton = contenido?.hero_boton || 'DESCUBRIR LA COLECCIÓN';

  const medidaTitulo = contenido?.medida_titulo || 'A medida';
  const medidaTexto =
    contenido?.medida_texto ||
    'Cada prenda es pensada y confeccionada para adaptarse a tu silueta. Agenda una cita o escríbenos por WhatsApp para crear una pieza única.';
  const medidaBoton = contenido?.medida_boton || 'DESCUBRIR A MEDIDA';

  const atelierImagen = contenido?.atelier_imagen || '';
  const atelierTitulo = contenido?.atelier_titulo || 'El Atelier';
  const atelierTexto =
    contenido?.atelier_texto ||
    'Nuestro taller nace del amor por los detalles, los acabados limpios y la confección local dedicada.';

  const footerFrase =
    contenido?.footer_frase ||
    'Diseño, confección y piezas seleccionadas en Nicaragua.';

  // Solo productos visibles y que NO sean servicios internos
  const productosVisibles = useMemo(() => {
    return (productos || []).filter(
      (p) =>
        p.visible_tienda !== false &&
        (p.categoria || '').toLowerCase() !== 'servicio'
    );
  }, [productos]);

  // Resultados si el usuario escribe en la lupa
  const resultadosBusqueda = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return [];
    return productosVisibles.filter(
      (p) =>
        (p.nombre || '').toLowerCase().includes(q) ||
        (p.categoria || '').toLowerCase().includes(q) ||
        (p.color || '').toLowerCase().includes(q)
    );
  }, [productosVisibles, busqueda]);

  // Cuadrícula editorial 2×2 (primeras 4 piezas destacadas o recientes)
  const destacadosGrid = useMemo(() => {
    const marcados = productosVisibles.filter((p) => p.destacado === true);
    const base = marcados.length >= 4 ? marcados : productosVisibles;
    return base.slice(0, 4);
  }, [productosVisibles]);

  // Carrusel horizontal (piezas restantes, o todas si hay pocas)
  const carruselProductos = useMemo(() => {
    const idsGrid = new Set(destacadosGrid.map((p) => p.id));
    const restantes = productosVisibles.filter((p) => !idsGrid.has(p.id));
    return restantes.length > 0 ? restantes : productosVisibles;
  }, [productosVisibles, destacadosGrid]);

  // Categorías únicas
  const listaCategorias = useMemo(() => {
    if (categorias && categorias.length > 0) return categorias;
    const setCats = new Set(
      productosVisibles.map((p) => p.categoria).filter(Boolean)
    );
    return Array.from(setCats).map((nombre, i) => ({ id: i, nombre }));
  }, [categorias, productosVisibles]);

  const primeraFotoFallback = productosVisibles.find((p) => p.imagen_url)?.imagen_url || '';

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col">
      {/* Header minimalista fijo */}
      <header className="sticky top-0 z-40 bg-[#faf8f5]/95 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Izquierda: Menú hamburguesa + Lupa */}
          <div className="flex items-center gap-3 w-24">
            <button
              type="button"
              onClick={() => setMenuAbierto(true)}
              className="p-1.5 text-stone-800 hover:text-stone-500 transition"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setBuscadorAbierto((prev) => !prev)}
              className="p-1.5 text-stone-800 hover:text-stone-500 transition"
              aria-label="Buscar"
            >
              {buscadorAbierto ? (
                <X className="w-5 h-5" strokeWidth={1.5} />
              ) : (
                <Search className="w-5 h-5" strokeWidth={1.5} />
              )}
            </button>
          </div>

          {/* Centro: Logo tipográfico */}
          <Link href="/" className="text-center">
            <span className="font-serif text-xl sm:text-2xl tracking-[0.22em] font-semibold text-stone-900 block leading-none">
              {nombreTienda}
            </span>
            <span className="text-[9px] uppercase tracking-[0.26em] text-[#9A7B56] mt-1 block">
              {subtituloTienda}
            </span>
          </Link>

          {/* Derecha: Admin + WhatsApp */}
          <div className="flex items-center justify-end gap-2 w-24">
            {onAbrirAdmin ? (
              <button
                type="button"
                onClick={onAbrirAdmin}
                className="p-1.5 text-stone-600 hover:text-stone-900 transition"
                title="Panel Privado"
              >
                <Lock className="w-4 h-4" strokeWidth={1.5} />
              </button>
            ) : (
              <Link
                href="/admin"
                className="p-1.5 text-stone-600 hover:text-stone-900 transition"
                title="Panel Privado"
              >
                <Lock className="w-4 h-4" strokeWidth={1.5} />
              </Link>
            )}
            <a
              href={`https://wa.me/${whatsappNumero}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-stone-800 hover:text-emerald-700 transition"
              aria-label="WhatsApp"
            >
              <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
            </a>
          </div>
        </div>

        {/* Barra de búsqueda desplegable */}
        {buscadorAbierto && (
          <div className="border-t border-stone-200 bg-[#faf8f5] px-4 py-3">
            <div className="max-w-xl mx-auto">
              <input
                autoFocus
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar prenda, categoría o color..."
                className="w-full bg-white border border-stone-300 px-4 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              />
              {busqueda.trim() && (
                <div className="mt-3 max-h-72 overflow-y-auto divide-y divide-stone-200 bg-white border border-stone-200">
                  {resultadosBusqueda.length > 0 ? (
                    resultadosBusqueda.map((p) => (
                      <Link
                        key={p.id}
                        href={`/producto/${p.id}`}
                        onClick={() => {
                          setBuscadorAbierto(false);
                          setBusqueda('');
                        }}
                        className="flex items-center gap-3 p-2.5 hover:bg-stone-50 transition"
                      >
                        <div className="w-12 h-14 bg-stone-100 overflow-hidden shrink-0">
                          {p.imagen_url && (
                            <img
                              src={p.imagen_url}
                              alt={p.nombre}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs uppercase tracking-wider font-medium text-stone-900 truncate">
                            {p.nombre}
                          </p>
                          <p className="text-xs text-stone-500">
                            C$ {Number(p.precio_venta || 0).toFixed(2)}
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <p className="p-4 text-xs text-stone-500 text-center">
                      No encontramos piezas con &ldquo;{busqueda}&rdquo;.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Menú lateral deslizante (Drawer) */}
      {menuAbierto && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMenuAbierto(false)}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] bg-[#faf8f5] h-full flex flex-col justify-between p-6 shadow-xl overflow-y-auto">
            <div>
              <div className="flex items-center justify-between border-b border-stone-200 pb-4 mb-6">
                <span className="font-serif text-lg tracking-[0.2em] font-semibold">
                  {nombreTienda}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuAbierto(false)}
                  className="p-1 text-stone-600 hover:text-stone-900"
                  aria-label="Cerrar menú"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="space-y-5 text-sm uppercase tracking-[0.16em]">
                <Link
                  href="/atelier"
                  onClick={() => setMenuAbierto(false)}
                  className="block py-1 text-stone-900 hover:text-[#9A7B56] transition"
                >
                  El Atelier
                </Link>

                {/* Submenú desplegable: La Colección */}
                <div>
                  <button
                    type="button"
                    onClick={() => setColeccionDesplegada((prev) => !prev)}
                    className="w-full flex items-center justify-between py-1 text-stone-900 hover:text-[#9A7B56] transition uppercase tracking-[0.16em]"
                  >
                    <span>La Colección</span>
                    {coleccionDesplegada ? (
                      <ChevronDown className="w-4 h-4" strokeWidth={1.5} />
                    ) : (
                      <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                    )}
                  </button>

                  {coleccionDesplegada && (
                    <div className="mt-2.5 pl-4 space-y-2.5 border-l border-stone-200 text-xs tracking-[0.14em] text-stone-600">
                      <Link
                        href="/coleccion/todas"
                        onClick={() => setMenuAbierto(false)}
                        className="block hover:text-stone-900 transition"
                      >
                        Ver todo
                      </Link>
                      {listaCategorias.map((c) => (
                        <Link
                          key={c.id || c.nombre}
                          href={`/coleccion/${encodeURIComponent(c.nombre)}`}
                          onClick={() => setMenuAbierto(false)}
                          className="block hover:text-stone-900 transition"
                        >
                          {c.nombre}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  href="/a-medida"
                  onClick={() => setMenuAbierto(false)}
                  className="block py-1 text-stone-900 hover:text-[#9A7B56] transition"
                >
                  A medida
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-stone-200 space-y-3 text-xs">
              <a
                href={`https://wa.me/${whatsappNumero}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-stone-700 hover:text-stone-900 uppercase tracking-wider"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.5} /> WhatsApp
              </a>
              <Link
                href="/admin"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 text-stone-500 hover:text-stone-900 uppercase tracking-wider"
              >
                <Lock className="w-3.5 h-3.5" strokeWidth={1.5} /> Panel Admin
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* 1. Hero a pantalla completa */}
      <section className="relative w-full h-[78vh] min-h-[480px] max-h-[820px] bg-stone-200 overflow-hidden flex items-end justify-center">
        {(heroImagen || primeraFotoFallback) && (
          <img
            src={heroImagen || primeraFotoFallback}
            alt={heroTitulo}
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />

        <div className="relative z-10 max-w-2xl mx-auto px-6 pb-14 text-center text-white space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-stone-200">
            {heroEtiqueta}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-normal leading-tight">
            {heroTitulo}
          </h1>
          <div className="pt-2">
            <Link
              href="/coleccion/todas"
              className="inline-block bg-stone-950 hover:bg-stone-800 text-white text-[11px] uppercase tracking-[0.2em] px-7 py-3.5 transition"
            >
              {heroBoton}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Cuadrícula editorial 2×2 (fotos limpias sin marcos ni sombras) */}
      <section id="coleccion" className="max-w-7xl w-full mx-auto px-4 py-14">
        {destacadosGrid.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {destacadosGrid.map((p) => (
              <Link
                key={p.id}
                href={`/producto/${p.id}`}
                className="group block"
              >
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
                  <h3 className="text-xs uppercase tracking-[0.14em] text-stone-900 truncate">
                    {p.nombre}
                  </h3>
                  <p className="text-xs text-stone-500 mt-1">
                    C$ {Number(p.precio_venta || 0).toFixed(2)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-stone-500 py-10">
            Aún no hay piezas publicadas en la colección.
          </p>
        )}
      </section>

      {/* 3. Bloque "A medida" */}
      <section className="max-w-2xl mx-auto px-6 py-12 text-center space-y-5">
        <h2 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900">
          {medidaTitulo}
        </h2>
        <p className="text-sm text-stone-600 leading-relaxed">{medidaTexto}</p>
        <div className="pt-2">
          <Link
            href="/a-medida"
            className="inline-block bg-stone-950 hover:bg-stone-800 text-white text-[11px] uppercase tracking-[0.2em] px-7 py-3.5 transition"
          >
            {medidaBoton}
          </Link>
        </div>
      </section>

      {/* 4. Banner de identidad + El Atelier */}
      <section className="w-full py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="aspect-[4/5] bg-stone-200 overflow-hidden">
            {atelierImagen || primeraFotoFallback ? (
              <img
                src={atelierImagen || primeraFotoFallback}
                alt={atelierTitulo}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                Foto del Atelier
              </div>
            )}
          </div>
          <div className="px-2 md:px-10 space-y-4 text-center md:text-left">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#9A7B56]">
              {nombreTienda}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-stone-900">
              {atelierTitulo}
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed max-w-md mx-auto md:mx-0">
              {atelierTexto}
            </p>
            <div className="pt-2">
              <Link
                href="/atelier"
                className="inline-block border border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white text-[11px] uppercase tracking-[0.2em] px-7 py-3 transition"
              >
                Conocer más
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Carrusel horizontal limpio */}
      {carruselProductos.length > 0 && (
        <section className="max-w-7xl w-full mx-auto px-4 py-14 space-y-6">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
              Selección disponible
            </h2>
            <Link
              href="/coleccion/todas"
              className="text-[11px] uppercase tracking-[0.18em] text-stone-600 hover:text-stone-900 border-b border-stone-400 pb-0.5"
            >
              Ver todo
            </Link>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
            {carruselProductos.map((p) => (
              <Link
                key={p.id}
                href={`/producto/${p.id}`}
                className="snap-start shrink-0 w-[68vw] sm:w-[260px] group"
              >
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
                <div className="pt-2.5">
                  <h3 className="text-xs uppercase tracking-[0.12em] text-stone-900 truncate">
                    {p.nombre}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    C$ {Number(p.precio_venta || 0).toFixed(2)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. Footer editorial */}
      <footer className="mt-auto border-t border-stone-200 bg-[#f4f1ec] text-stone-800">
        <div className="max-w-5xl mx-auto px-6 py-12 space-y-8">
          <div className="text-center space-y-2">
            <p className="font-serif text-xl tracking-[0.22em]">{nombreTienda}</p>
            <p className="text-xs text-stone-500 max-w-md mx-auto">{footerFrase}</p>
          </div>

          {/* Acordeón Ayuda */}
          <div className="max-w-md mx-auto border-y border-stone-300">
            <button
              type="button"
              onClick={() => setAyudaAbierta((prev) => !prev)}
              className="w-full py-3.5 flex items-center justify-between text-xs uppercase tracking-[0.18em]"
            >
              <span>Ayuda</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  ayudaAbierta ? 'rotate-180' : ''
                }`}
                strokeWidth={1.5}
              />
            </button>
            {ayudaAbierta && (
              <div className="pb-4 space-y-2 text-xs text-stone-600">
                <Link href="/a-medida" className="block hover:text-stone-900">
                  Guía de medidas y pedidos personalizados
                </Link>
                <Link href="/atelier" className="block hover:text-stone-900">
                  Ubicación y horarios del Atelier
                </Link>
                <a
                  href={`https://wa.me/${whatsappNumero}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-stone-900"
                >
                  Atención directa por WhatsApp
                </a>
              </div>
            )}
          </div>

          <div className="text-center text-[11px] uppercase tracking-[0.16em] text-stone-500">
            © {new Date().getFullYear()} {nombreTienda}
          </div>
        </div>
      </footer>
    </div>
  );
}
