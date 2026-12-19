import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { Save, Printer, Loader2 } from 'lucide-react';

const CAMPOS_MEDIDAS = [
  { key: 'm_cuello', label: 'Cuello' },
  { key: 'm_busto', label: 'Busto / Pecho' },
  { key: 'm_cintura', label: 'Cintura' },
  { key: 'm_cadera', label: 'Cadera' },
  { key: 'm_sisa', label: 'Sisa' },
  { key: 'm_ancho_esp', label: 'Ancho de Espalda' },
  { key: 'm_l_hombro', label: 'Largo de Hombro' },
  { key: 'm_sep_busto', label: 'Separación de Busto' },
  { key: 'm_l_busto', label: 'Largo de Busto / Altura' },
  { key: 'm_eph_pecho', label: 'EPH Pecho' },
  { key: 'm_eph_esp_baja', label: 'EPH Espalda Baja' },
  { key: 'm_l_t_del', label: 'Largo Talle Delantero' },
  { key: 'm_l_t_tra', label: 'Largo Talle Trasero' },
  { key: 'm_l_costado', label: 'Largo de Costado' },
  { key: 'm_l_escote', label: 'Largo de Escote' },
  { key: 'm_a_escote', label: 'Ancho de Escote' },
  { key: 'm_l_cadera', label: 'Altura de Cadera' },
  { key: 'm_l_falda', label: 'Largo de Falda' },
  { key: 'm_l_rodilla', label: 'Largo a Rodilla' },
  { key: 'm_rodilla_c', label: 'Contorno Rodilla' },
  { key: 'm_muslo', label: 'Contorno Muslo' },
  { key: 'm_ruedo_c', label: 'Contorno Ruedo' },
  { key: 'm_l_tiro_del', label: 'Largo Tiro Delantero' },
  { key: 'm_l_tiro_tot', label: 'Largo Tiro Total' },
  { key: 'm_sep_trasero', label: 'Separación Trasero' },
  { key: 'm_ruedo_opcion', label: 'Largo Ruedo / Pantalón' },
];

const MANGAS_KEYS = [
  { key: 'm_lmc_p', label: 'Manga Corta' },
  { key: 'm_lm34_p', label: 'Manga 3/4' },
  { key: 'm_lml_p', label: 'Manga Larga' },
];

export default function MedidasView({ clientes }) {
  const [idCliente, setIdCliente] = useState('');
  const [genero, setGenero] = useState('Mujer');
  const [fechaToma, setFechaToma] = useState('');
  const [fechaTallaje, setFechaTallaje] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');

  const [valores, setValores] = useState({});
  const [mangas, setMangas] = useState({
    m_lmc_p: { largo: '', puno: '' },
    m_lm34_p: { largo: '', puno: '' },
    m_lml_p: { largo: '', puno: '' },
  });
  const [opciones, setOpciones] = useState({ m_ruedo_opcion: 'Pantalon' });
  const [adicionales, setAdicionales] = useState({
    m_largo_adic: 'Largo adicional',
    m_contorno_adic: 'Contorno adicional',
  });

  const [idMedidaActual, setIdMedidaActual] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const clientesOrdenados = useMemo(
    () => [...clientes].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '')),
    [clientes]
  );

  const clienteSel = clientes.find((c) => c.id === idCliente);

  const limpiarFormulario = () => {
    setIdMedidaActual(null);
    setFechaToma('');
    setFechaTallaje('');
    setFechaEntrega('');
    setValores({});
    setMangas({
      m_lmc_p: { largo: '', puno: '' },
      m_lm34_p: { largo: '', puno: '' },
      m_lml_p: { largo: '', puno: '' },
    });
    setOpciones({ m_ruedo_opcion: 'Pantalon' });
    setAdicionales({
      m_largo_adic: 'Largo adicional',
      m_contorno_adic: 'Contorno adicional',
    });
  };

  useEffect(() => {
    if (!idCliente) {
      limpiarFormulario();
      setMensaje('');
      return;
    }

    const cargarFicha = async () => {
      setCargando(true);
      setMensaje('');
      const { data: rows, error } = await supabase
        .from('medidas')
        .select('*')
        .eq('id_cliente', idCliente)
        .eq('genero', genero)
        .order('fecha_actualizacion', { ascending: false })
        .limit(1);

      if (error) {
        setMensaje('Error al cargar medidas: ' + error.message);
        limpiarFormulario();
      } else {
        const data = rows?.[0] || null;
        if (data) {
          setIdMedidaActual(data.id_medida);
          setFechaToma(data.fecha_toma || '');
          setFechaTallaje(data.fecha_tallaje || '');
          setFechaEntrega(data.fecha_entrega || '');

          const dm = data.datos_medidas || {};
          setValores(dm.valores || {});
          setOpciones(dm.opciones || { m_ruedo_opcion: 'Pantalon' });
          setAdicionales(
            dm.adicionales || {
              m_largo_adic: 'Largo adicional',
              m_contorno_adic: 'Contorno adicional',
            }
          );
          const mc = dm.mangasCompuestas || {};
          setMangas({
            m_lmc_p: { largo: mc.m_lmc_p?.largo ?? '', puno: mc.m_lmc_p?.puno ?? '' },
            m_lm34_p: { largo: mc.m_lm34_p?.largo ?? '', puno: mc.m_lm34_p?.puno ?? '' },
            m_lml_p: { largo: mc.m_lml_p?.largo ?? '', puno: mc.m_lml_p?.puno ?? '' },
          });
          setMensaje(`Ficha cargada (${data.id_medida})`);
        } else {
          limpiarFormulario();
          setMensaje('Sin medidas guardadas para este cliente y formato.');
        }
      }
      setCargando(false);
    };

    cargarFicha();
  }, [idCliente, genero]);

  const handleValor = (key, val) => {
    setValores((prev) => ({ ...prev, [key]: val }));
  };

  const handleManga = (key, field, val) => {
    setMangas((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: val },
    }));
  };

  const guardarFicha = async (e) => {
    e.preventDefault();
    if (!idCliente) {
      alert('Selecciona un cliente primero.');
      return;
    }

    setGuardando(true);
    const datosMedidas = {
      valores,
      opciones,
      adicionales,
      mangasCompuestas: mangas,
    };

    const payload = {
      id_cliente: idCliente,
      nombre_cliente: clienteSel?.nombre || '',
      genero,
      fecha_toma: fechaToma || null,
      fecha_tallaje: fechaTallaje || null,
      fecha_entrega: fechaEntrega || null,
      datos_medidas: datosMedidas,
      fecha_actualizacion: new Date().toISOString(),
    };

    let error;
    if (idMedidaActual) {
      const res = await supabase
        .from('medidas')
        .update(payload)
        .eq('id_medida', idMedidaActual);
      error = res.error;
    } else {
      const nuevoId = `MED-${Math.floor(1000 + Math.random() * 9000)}`;
      const res = await supabase
        .from('medidas')
        .insert([{ id_medida: nuevoId, ...payload }]);
      error = res.error;
      if (!error) setIdMedidaActual(nuevoId);
    }

    setGuardando(false);
    if (error) {
      alert('Error al guardar medidas: ' + error.message);
    } else {
      setMensaje('Medidas guardadas correctamente.');
    }
  };

  const imprimirFicha = () => {
    window.print();
  };

  return (
    <div className="space-y-4 print-compacto">
      {/* Encabezado visible en pantalla */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h2 className="text-2xl font-serif font-bold">Ficha de Medidas</h2>
          <p className="text-xs text-stone-500">
            Registro de medidas y fechas por cliente
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={imprimirFicha}
            className="bg-stone-800 hover:bg-stone-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Encabezado compacto solo para impresión */}
      <div className="hidden print:block border-b border-stone-400 pb-1 mb-2">
        <div className="flex justify-between items-baseline">
          <h1 className="font-serif text-base font-bold">DAIELLAS — Ficha de Medidas</h1>
          <span className="text-[10px] text-stone-600">
            {idMedidaActual || 'Nueva ficha'} · {genero}
          </span>
        </div>
        <div className="text-[10px] font-semibold mt-0.5">
          Cliente: {clienteSel?.nombre || '—'}
          {clienteSel?.telefono ? ` · Tel: ${clienteSel.telefono}` : ''}
        </div>
      </div>

      {/* Selector de cliente y género (oculto al imprimir) */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-3 gap-3 print:hidden">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Cliente
          </label>
          <select
            value={idCliente}
            onChange={(e) => setIdCliente(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">Seleccionar cliente...</option>
            {clientesOrdenados.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Formato
          </label>
          <select
            value={genero}
            onChange={(e) => setGenero(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="Mujer">Mujer</option>
            <option value="Hombre">Hombre</option>
            <option value="Niña">Niña</option>
            <option value="Niño">Niño</option>
          </select>
        </div>
      </div>

      {cargando && (
        <p className="text-xs text-stone-500 flex items-center gap-2 print:hidden">
          <Loader2 className="w-4 h-4 animate-spin" /> Cargando ficha...
        </p>
      )}

      {mensaje && !cargando && (
        <p className="text-xs text-stone-600 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2 print:hidden">
          {mensaje}
        </p>
      )}

      {/* Formulario / Ficha imprimible */}
      <form
        onSubmit={guardarFicha}
        className="bg-white p-5 print:p-2 rounded-2xl border border-stone-200 print:border-0 space-y-4 print:space-y-1.5"
      >
        {/* Fechas */}
        <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-3 print:gap-2 print-no-break">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-0.5">
              Fecha de Toma
            </label>
            <input
              type="date"
              value={fechaToma}
              onChange={(e) => setFechaToma(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-stone-300 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-0.5">
              Fecha de Tallaje
            </label>
            <input
              type="date"
              value={fechaTallaje}
              onChange={(e) => setFechaTallaje(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-stone-300 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-0.5">
              Fecha de Entrega
            </label>
            <input
              type="date"
              value={fechaEntrega}
              onChange={(e) => setFechaEntrega(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-stone-300 rounded-xl text-sm"
            />
          </div>
        </div>

        {/* Medidas principales en 4 columnas al imprimir */}
        <div className="border-t border-stone-200 pt-3 print:pt-1 print-no-break">
          <h3 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Medidas Principales (cm)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 print:grid-cols-4 gap-2.5 print:gap-1">
            {CAMPOS_MEDIDAS.map((c) => (
              <div key={c.key}>
                <label className="block text-[11px] font-medium text-stone-600 truncate">
                  {c.label}
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={valores[c.key] ?? ''}
                  onChange={(e) => handleValor(c.key, e.target.value)}
                  className="w-full px-2 py-1 border border-stone-300 rounded-lg text-sm"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Adicionales y opción de ruedo */}
        <div className="border-t border-stone-200 pt-3 print:pt-1 print-no-break">
          <h3 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Medidas Adicionales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-2.5 print:gap-1">
            <div>
              <input
                type="text"
                value={adicionales.m_largo_adic || ''}
                onChange={(e) =>
                  setAdicionales({ ...adicionales, m_largo_adic: e.target.value })
                }
                placeholder="Etiqueta largo adicional"
                className="w-full text-[11px] font-medium text-stone-700 border-b border-stone-200 mb-0.5 focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                value={valores.m_largo_adic ?? ''}
                onChange={(e) => handleValor('m_largo_adic', e.target.value)}
                className="w-full px-2 py-1 border border-stone-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <input
                type="text"
                value={adicionales.m_contorno_adic || ''}
                onChange={(e) =>
                  setAdicionales({ ...adicionales, m_contorno_adic: e.target.value })
                }
                placeholder="Etiqueta contorno adicional"
                className="w-full text-[11px] font-medium text-stone-700 border-b border-stone-200 mb-0.5 focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                value={valores.m_contorno_adic ?? ''}
                onChange={(e) => handleValor('m_contorno_adic', e.target.value)}
                className="w-full px-2 py-1 border border-stone-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-stone-600">
                Opción de Ruedo
              </label>
              <select
                value={opciones.m_ruedo_opcion || 'Pantalon'}
                onChange={(e) =>
                  setOpciones({ ...opciones, m_ruedo_opcion: e.target.value })
                }
                className="w-full px-2 py-1 border border-stone-300 rounded-lg text-sm"
              >
                <option value="Pantalon">Pantalón</option>
                <option value="Vestido">Vestido</option>
                <option value="Falda">Falda</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mangas compuestas */}
        <div className="border-t border-stone-200 pt-3 print:pt-1 print-no-break">
          <h3 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Mangas (Largo y Puño)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-2.5 print:gap-1">
            {MANGAS_KEYS.map((m) => (
              <div
                key={m.key}
                className="border border-stone-200 rounded-xl p-2.5 print:p-1 bg-stone-50"
              >
                <p className="text-[11px] font-semibold text-stone-800 mb-1">
                  {m.label}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label className="block text-[10px] text-stone-500">Largo</label>
                    <input
                      type="number"
                      step="0.1"
                      value={mangas[m.key]?.largo ?? ''}
                      onChange={(e) => handleManga(m.key, 'largo', e.target.value)}
                      className="w-full px-2 py-1 border border-stone-300 rounded-lg text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-stone-500">Puño</label>
                    <input
                      type="number"
                      step="0.1"
                      value={mangas[m.key]?.puno ?? ''}
                      onChange={(e) => handleManga(m.key, 'puno', e.target.value)}
                      className="w-full px-2 py-1 border border-stone-300 rounded-lg text-xs bg-white"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2 print:hidden">
          <button
            type="submit"
            disabled={guardando || !idCliente}
            className="bg-emerald-700 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-60"
          >
            {guardando ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Guardar Medidas
          </button>
        </div>
      </form>
    </div>
  );
}
