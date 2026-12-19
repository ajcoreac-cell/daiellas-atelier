import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { Save, Printer, Loader2 } from 'lucide-react';

const CAMPOS_MEDIDAS = [
  { key: 'm_cuello', label: 'Cuello', tieneSexta: true },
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

const dividir = (val, n) => {
  const num = parseFloat(val);
  if (isNaN(num) || num <= 0) return '—';
  return (num / n).toFixed(1);
};

export default function MedidasView({ clientes }) {
  const [idCliente, setIdCliente] = useState('');
  const [genero, setGenero] = useState('Mujer');
  const [fechaToma, setFechaToma] = useState('');
  const [fechaEntregaCot, setFechaEntregaCot] = useState('');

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
    setFechaEntregaCot('');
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

      const cli = clientes.find((c) => c.id === idCliente);

      // 1. Cargar medidas más recientes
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

      // 2. Buscar si el cliente tiene una cotización con fecha de entrega
      if (cli?.nombre) {
        const { data: cots } = await supabase
          .from('cotizaciones')
          .select('fecha_entrega, estado')
          .eq('cliente', cli.nombre)
          .not('fecha_entrega', 'is', null)
          .neq('estado', 'Cancelada')
          .order('fecha_entrega', { ascending: false })
          .limit(1);

        if (cots && cots.length > 0 && cots[0].fecha_entrega) {
          setFechaEntregaCot(cots[0].fecha_entrega);
        } else {
          setFechaEntregaCot('');
        }
      }

      setCargando(false);
    };

    cargarFicha();
  }, [idCliente, genero, clientes]);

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

  // =========================================================================
  // IMPRESIÓN EN 1 SOLA HOJA CON MITADES, CUARTAS Y SEXTAS (Cuello)
  // =========================================================================
  const imprimirFicha = () => {
    if (!clienteSel) {
      alert('Selecciona un cliente para imprimir su ficha.');
      return;
    }

    const mitad = Math.ceil(CAMPOS_MEDIDAS.length / 2);
    const colIzq = CAMPOS_MEDIDAS.slice(0, mitad);
    const colDer = CAMPOS_MEDIDAS.slice(mitad);

    const renderTabla = (lista) => `
      <table>
        <thead>
          <tr>
            <th style="text-align:left;">Medida</th>
            <th>cm</th>
            <th>1/2</th>
            <th>1/4</th>
            <th>1/6</th>
          </tr>
        </thead>
        <tbody>
          ${lista
            .map((c) => {
              const v = valores[c.key] ?? '';
              return `
                <tr>
                  <td class="lbl">${c.label}</td>
                  <td class="val">${v}</td>
                  <td class="frac">${dividir(v, 2)}</td>
                  <td class="frac">${dividir(v, 4)}</td>
                  <td class="frac">${c.tieneSexta ? dividir(v, 6) : ''}</td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    const bloqueEntrega = fechaEntregaCot
      ? `<span><strong>Fecha Entrega (Cotización):</strong> ${fechaEntregaCot}</span>`
      : '';

    const w = window.open('', '_blank', 'width=850,height=950');
    w.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medidas_${clienteSel.nombre}</title>
          <style>
            @page { size: letter portrait; margin: 0.35in; }
            * { box-sizing: border-box; font-family: Arial, sans-serif; color: #1c1917; }
            body { margin: 0; padding: 0; font-size: 10px; }
            .header { border-bottom: 2px solid #1c1917; padding-bottom: 5px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: baseline; }
            .header h1 { margin: 0; font-size: 16px; letter-spacing: 0.8px; }
            .meta { display: flex; flex-wrap: wrap; gap: 14px; background: #f5f5f4; padding: 6px 8px; border-radius: 5px; margin-bottom: 8px; font-size: 10.5px; }
            h2 { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #57534e; margin: 8px 0 4px; border-bottom: 1px solid #d6d3d1; padding-bottom: 2px; }
            .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #e7e5e4; font-size: 9.5px; padding: 3px 4px; border: 1px solid #d6d3d1; text-align: center; }
            td { border: 1px solid #d6d3d1; padding: 3px 4px; font-size: 10px; }
            .lbl { font-weight: bold; background: #fafaf9; }
            .val { text-align: center; font-weight: bold; width: 38px; }
            .frac { text-align: center; color: #44403c; width: 36px; }
            .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
            .box { border: 1px solid #d6d3d1; border-radius: 4px; padding: 5px 7px; font-size: 10px; }
            .box-title { font-weight: bold; font-size: 9.5px; color: #57534e; margin-bottom: 2px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>DAIELLAS — Ficha de Medidas</h1>
            <span>${idMedidaActual || 'Nueva ficha'} · ${genero}</span>
          </div>

          <div class="meta">
            <span><strong>Cliente:</strong> ${clienteSel.nombre}</span>
            ${clienteSel.telefono ? `<span><strong>Tel:</strong> ${clienteSel.telefono}</span>` : ''}
            <span><strong>Fecha de Medida:</strong> ${fechaToma || '—'}</span>
            ${bloqueEntrega}
          </div>

          <h2>Medidas Principales (cm) — con Mitades (1/2), Cuartas (1/4) y Sexta de Cuello (1/6)</h2>
          <div class="two-col">
            ${renderTabla(colIzq)}
            ${renderTabla(colDer)}
          </div>

          <h2>Medidas Adicionales</h2>
          <div class="grid3">
            <div class="box">
              <div class="box-title">${adicionales.m_largo_adic || 'Largo adicional'}</div>
              <div><strong>${valores.m_largo_adic ?? '—'}</strong> &nbsp;|&nbsp; 1/2: ${dividir(valores.m_largo_adic, 2)} &nbsp;|&nbsp; 1/4: ${dividir(valores.m_largo_adic, 4)}</div>
            </div>
            <div class="box">
              <div class="box-title">${adicionales.m_contorno_adic || 'Contorno adicional'}</div>
              <div><strong>${valores.m_contorno_adic ?? '—'}</strong> &nbsp;|&nbsp; 1/2: ${dividir(valores.m_contorno_adic, 2)} &nbsp;|&nbsp; 1/4: ${dividir(valores.m_contorno_adic, 4)}</div>
            </div>
            <div class="box">
              <div class="box-title">Opción de Ruedo</div>
              <div><strong>${opciones.m_ruedo_opcion || 'Pantalon'}</strong></div>
            </div>
          </div>

          <h2>Mangas (Largo y Puño)</h2>
          <div class="grid3">
            ${MANGAS_KEYS.map(
              (m) => `
              <div class="box">
                <div class="box-title">${m.label}</div>
                <div>Largo: <strong>${mangas[m.key]?.largo || '—'}</strong> (1/2: ${dividir(mangas[m.key]?.largo, 2)} · 1/4: ${dividir(mangas[m.key]?.largo, 4)})</div>
                <div>Puño: <strong>${mangas[m.key]?.puno || '—'}</strong> (1/2: ${dividir(mangas[m.key]?.puno, 2)} · 1/4: ${dividir(mangas[m.key]?.puno, 4)})</div>
              </div>
            `
            ).join('')}
          </div>
        </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 300);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Ficha de Medidas</h2>
          <p className="text-xs text-stone-500">
            Cálculo automático de mitades (1/2), cuartas (1/4) y sexta de cuello (1/6)
          </p>
        </div>
        <button
          type="button"
          onClick={imprimirFicha}
          className="bg-stone-800 hover:bg-stone-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5"
        >
          <Printer className="w-4 h-4" /> Imprimir / PDF
        </button>
      </div>

      {/* Selector de cliente y género */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-3 gap-3">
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
        <p className="text-xs text-stone-500 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Cargando ficha...
        </p>
      )}

      {mensaje && !cargando && (
        <p className="text-xs text-stone-600 bg-stone-100 border border-stone-200 rounded-xl px-3 py-2">
          {mensaje}
        </p>
      )}

      <form
        onSubmit={guardarFicha}
        className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4"
      >
        {/* Solo Fecha de Medida, y Fecha de Entrega únicamente si existe en cotización */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-0.5">
              Fecha de Medida
            </label>
            <input
              type="date"
              value={fechaToma}
              onChange={(e) => setFechaToma(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-stone-300 rounded-xl text-sm"
            />
          </div>

          {fechaEntregaCot && (
            <div>
              <label className="block text-xs font-semibold text-amber-800 mb-0.5">
                Fecha de Entrega (desde cotización)
              </label>
              <input
                type="date"
                readOnly
                value={fechaEntregaCot}
                className="w-full px-2.5 py-1.5 border border-amber-300 bg-amber-50 rounded-xl text-sm font-semibold text-amber-900"
              />
            </div>
          )}
        </div>

        {/* Medidas principales con mitades, cuartas y sexta (cuello) */}
        <div className="border-t border-stone-200 pt-3">
          <h3 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Medidas Principales (cm)
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {CAMPOS_MEDIDAS.map((c) => {
              const v = valores[c.key] ?? '';
              return (
                <div key={c.key} className="border border-stone-100 rounded-xl p-2 bg-stone-50/60">
                  <label className="block text-[11px] font-semibold text-stone-700 truncate">
                    {c.label}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={v}
                    onChange={(e) => handleValor(c.key, e.target.value)}
                    className="w-full mt-0.5 px-2 py-1 border border-stone-300 rounded-lg text-sm bg-white"
                  />
                  <div className="flex flex-wrap gap-x-2 text-[10px] text-stone-500 mt-1">
                    <span>1/2: <strong>{dividir(v, 2)}</strong></span>
                    <span>1/4: <strong>{dividir(v, 4)}</strong></span>
                    {c.tieneSexta && (
                      <span className="text-amber-800">1/6: <strong>{dividir(v, 6)}</strong></span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Adicionales */}
        <div className="border-t border-stone-200 pt-3">
          <h3 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Medidas Adicionales
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div className="border border-stone-100 rounded-xl p-2 bg-stone-50/60">
              <input
                type="text"
                value={adicionales.m_largo_adic || ''}
                onChange={(e) =>
                  setAdicionales({ ...adicionales, m_largo_adic: e.target.value })
                }
                placeholder="Etiqueta largo adicional"
                className="w-full text-[11px] font-semibold text-stone-700 bg-transparent border-b border-stone-200 mb-0.5 focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                value={valores.m_largo_adic ?? ''}
                onChange={(e) => handleValor('m_largo_adic', e.target.value)}
                className="w-full mt-0.5 px-2 py-1 border border-stone-300 rounded-lg text-sm bg-white"
              />
              <div className="flex gap-x-2 text-[10px] text-stone-500 mt-1">
                <span>1/2: <strong>{dividir(valores.m_largo_adic, 2)}</strong></span>
                <span>1/4: <strong>{dividir(valores.m_largo_adic, 4)}</strong></span>
              </div>
            </div>

            <div className="border border-stone-100 rounded-xl p-2 bg-stone-50/60">
              <input
                type="text"
                value={adicionales.m_contorno_adic || ''}
                onChange={(e) =>
                  setAdicionales({ ...adicionales, m_contorno_adic: e.target.value })
                }
                placeholder="Etiqueta contorno adicional"
                className="w-full text-[11px] font-semibold text-stone-700 bg-transparent border-b border-stone-200 mb-0.5 focus:outline-none"
              />
              <input
                type="number"
                step="0.1"
                value={valores.m_contorno_adic ?? ''}
                onChange={(e) => handleValor('m_contorno_adic', e.target.value)}
                className="w-full mt-0.5 px-2 py-1 border border-stone-300 rounded-lg text-sm bg-white"
              />
              <div className="flex gap-x-2 text-[10px] text-stone-500 mt-1">
                <span>1/2: <strong>{dividir(valores.m_contorno_adic, 2)}</strong></span>
                <span>1/4: <strong>{dividir(valores.m_contorno_adic, 4)}</strong></span>
              </div>
            </div>

            <div className="border border-stone-100 rounded-xl p-2 bg-stone-50/60">
              <label className="block text-[11px] font-semibold text-stone-700">
                Opción de Ruedo
              </label>
              <select
                value={opciones.m_ruedo_opcion || 'Pantalon'}
                onChange={(e) =>
                  setOpciones({ ...opciones, m_ruedo_opcion: e.target.value })
                }
                className="w-full mt-0.5 px-2 py-1 border border-stone-300 rounded-lg text-sm bg-white"
              >
                <option value="Pantalon">Pantalón</option>
                <option value="Vestido">Vestido</option>
                <option value="Falda">Falda</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mangas compuestas */}
        <div className="border-t border-stone-200 pt-3">
          <h3 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Mangas (Largo y Puño)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {MANGAS_KEYS.map((m) => (
              <div
                key={m.key}
                className="border border-stone-200 rounded-xl p-2.5 bg-stone-50"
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
                    <div className="text-[9.5px] text-stone-500 mt-0.5">
                      1/2: {dividir(mangas[m.key]?.largo, 2)} · 1/4: {dividir(mangas[m.key]?.largo, 4)}
                    </div>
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
                    <div className="text-[9.5px] text-stone-500 mt-0.5">
                      1/2: {dividir(mangas[m.key]?.puno, 2)} · 1/4: {dividir(mangas[m.key]?.puno, 4)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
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
