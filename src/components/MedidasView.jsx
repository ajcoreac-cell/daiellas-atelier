import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { Save, Printer, Loader2 } from 'lucide-react';

// =========================================================================
// FORMATOS EXACTOS SEGÚN TUS HOJAS MANUALES
// =========================================================================
const FORMATO_MUJER = [
  { n: 1, key: 'm_cuello', label: 'Contorno Cuello', tieneSexta: true },
  { n: 2, key: 'm_sisa', label: 'Contorno Sisa' },
  { n: 3, key: 'm_busto', label: 'Contorno Busto' },
  { n: 4, key: 'm_cintura', label: 'Contorno Cintura' },
  { n: 5, key: 'm_cadera', label: 'Contorno Cadera' },
  { n: 6, key: 'm_muslo', label: 'Contorno Muslo' },
  { n: 7, key: 'm_rodilla_c', label: 'Contorno Rodilla' },
  { n: 8, key: 'm_ruedo_c', label: 'Contorno Ruedo' },
  { n: 9, key: 'm_contorno_adic', label: 'Contorno Adicional', esAdicional: 'm_contorno_adic' },
  { n: 10, key: 'm_l_busto', label: 'Largo Busto' },
  { n: 11, key: 'm_l_t_del', label: 'Largo T. Delantero' },
  { n: 12, key: 'm_l_t_tra', label: 'Largo T. Trasero' },
  { n: 13, key: 'm_l_costado', label: 'Largo Costado' },
  { n: 14, key: 'm_l_cadera', label: 'Largo Cadera' },
  { n: 15, key: 'm_l_tiro_tot', label: 'Largo Tiro Total' },
  { n: 16, key: 'm_l_tiro_del', label: 'Largo Tiro Delantero' },
  { n: 17, key: 'm_l_falda', label: 'Largo Total de Falda' },
  { n: 18, key: 'm_l_rodilla', label: 'Largo Rodilla' },
  { n: 19, key: 'm_ruedo_opcion', label: 'Largo Total de Ruedo', esRuedo: true },
  { n: 20, key: 'm_largo_adic', label: 'Largo Adicional', esAdicional: 'm_largo_adic' },
  { n: 21, key: 'm_ancho_esp', label: 'Ancho Espalda' },
  { n: 22, key: 'm_l_hombro', label: 'Largo Hombro' },
  { n: 23, key: 'm_a_escote', label: 'Ancho Escote' },
  { n: 24, key: 'm_l_escote', label: 'Largo Escote' },
  { n: 25, key: 'm_lmc_p', label: 'LMC * P', esManga: true },
  { n: 26, key: 'm_lm34_p', label: 'LM ¾ * P', esManga: true },
  { n: 27, key: 'm_lml_p', label: 'LML * P', esManga: true },
  { n: 28, key: 'm_sep_busto', label: 'Separación Busto' },
  { n: 29, key: 'm_sep_trasero', label: 'Separación Trasero' },
  { n: 30, key: 'm_eph_pecho', label: 'Ancho de Pecho (EPH)' },
  { n: 31, key: 'm_eph_esp_baja', label: 'Ancho Espalda Baja (EPH)' },
];

const FORMATO_VARON = [
  { n: 1, key: 'm_cuello', label: 'Contorno Cuello', tieneSexta: true },
  { n: 2, key: 'm_sisa', label: 'Contorno Sisa' },
  { n: 3, key: 'm_busto', label: 'Contorno Tórax' },
  { n: 4, key: 'm_cintura', label: 'Contorno Cintura' },
  { n: 5, key: 'm_cadera', label: 'Contorno Recio' },
  { n: 6, key: 'm_rodilla_c', label: 'Contorno Rodilla' },
  { n: 7, key: 'm_ruedo_c', label: 'Contorno Ruedo' },
  { n: 8, key: 'm_contorno_adic', label: 'Contorno Adicional', esAdicional: 'm_contorno_adic' },
  { n: 9, key: 'm_l_t_del', label: 'Largo T. Delantero' },
  { n: 10, key: 'm_l_t_tra', label: 'Largo T. Trasero' },
  { n: 11, key: 'm_l_camisa', label: 'Largo Total de Camisa' },
  { n: 12, key: 'm_l_tiro_tot', label: 'Largo Tiro (+ 3 cms)' },
  { n: 13, key: 'm_l_rodilla', label: 'Largo Rodilla' },
  { n: 14, key: 'm_ruedo_opcion', label: 'Largo Total de Ruedo', esRuedo: true },
  { n: 15, key: 'm_largo_adic', label: 'Largo Adicional', esAdicional: 'm_largo_adic' },
  { n: 16, key: 'm_ancho_esp', label: 'Ancho Espalda' },
  { n: 17, key: 'm_l_hombro', label: 'Largo Hombro' },
  { n: 18, key: 'm_l_escote', label: 'Largo Escote para Solapa' },
  { n: 19, key: 'm_lmc_p', label: 'LMC * P', esManga: true },
  { n: 20, key: 'm_lm34_p', label: 'LM ¾ * P', esManga: true },
  { n: 21, key: 'm_lml_p', label: 'LML * P', esManga: true },
  { n: 22, key: 'm_l_ribete_puno', label: 'Largo de Ribete de puño' },
];

const dividir = (val, n) => {
  const num = parseFloat(val);
  if (isNaN(num) || num <= 0) return '';
  return (num / n).toFixed(1);
};

export default function MedidasView({ clientes }) {
  const [idCliente, setIdCliente] = useState('');
  const [genero, setGenero] = useState('Mujer');
  const [fechaToma, setFechaToma] = useState('');
  const [fechaEntregaCot, setFechaEntregaCot] = useState('');
  const [codigoDiseno, setCodigoDiseno] = useState('');

  const [valores, setValores] = useState({});
  const [mangas, setMangas] = useState({
    m_lmc_p: { largo: '', puno: '' },
    m_lm34_p: { largo: '', puno: '' },
    m_lml_p: { largo: '', puno: '' },
  });
  const [opciones, setOpciones] = useState({ m_ruedo_opcion: 'Pantalon' });
  const [adicionales, setAdicionales] = useState({
    m_largo_adic: '',
    m_contorno_adic: '',
  });

  const [idMedidaActual, setIdMedidaActual] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const esVaron = genero === 'Hombre' || genero === 'Varón' || genero === 'Niño';
  const formatoActual = esVaron ? FORMATO_VARON : FORMATO_MUJER;

  const clientesOrdenados = useMemo(
    () => [...clientes].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '')),
    [clientes]
  );

  const clienteSel = clientes.find((c) => c.id === idCliente);

  const limpiarFormulario = () => {
    setIdMedidaActual(null);
    setFechaToma('');
    setFechaEntregaCot('');
    setCodigoDiseno('');
    setValores({});
    setMangas({
      m_lmc_p: { largo: '', puno: '' },
      m_lm34_p: { largo: '', puno: '' },
      m_lml_p: { largo: '', puno: '' },
    });
    setOpciones({ m_ruedo_opcion: 'Pantalon' });
    setAdicionales({
      m_largo_adic: '',
      m_contorno_adic: '',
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
          setCodigoDiseno(dm.codigo_diseno || '');
          setOpciones(dm.opciones || { m_ruedo_opcion: 'Pantalon' });
          setAdicionales(
            dm.adicionales || {
              m_largo_adic: '',
              m_contorno_adic: '',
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
      codigo_diseno: codigoDiseno,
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
  // PDF IDÉNTICO A TU HOJA MANUAL (1 PÁGINA COMPLETA SIN DESPERDICIAR ESPACIO)
  // =========================================================================
  const imprimirFicha = () => {
    if (!clienteSel) {
      alert('Selecciona un cliente para imprimir su ficha.');
      return;
    }

    const tituloGenero = esVaron ? 'Varón' : 'Mujer';
    const paddingFila = esVaron ? '6px 6px' : '4px 6px';

    const filasHTML = formatoActual
      .map((item) => {
        if (item.esManga) {
          const mg = mangas[item.key] || { largo: '', puno: '' };
          const txt = mg.largo || mg.puno ? `${mg.largo || '—'} × ${mg.puno || '—'}` : '';
          const mitadTxt =
            mg.largo || mg.puno
              ? `${dividir(mg.largo, 2) || '—'} × ${dividir(mg.puno, 2) || '—'}`
              : '';
          const cuartaTxt =
            mg.largo || mg.puno
              ? `${dividir(mg.largo, 4) || '—'} × ${dividir(mg.puno, 4) || '—'}`
              : '';
          return `
            <tr>
              <td class="num">${item.n}</td>
              <td class="med">${item.label}</td>
              <td class="val">${txt}</td>
              <td class="val">${mitadTxt}</td>
              <td class="val">${cuartaTxt}</td>
              <td class="val"></td>
            </tr>
          `;
        }

        if (item.esRuedo) {
          const esPantalon = opciones.m_ruedo_opcion === 'Pantalon';
          const esShort = opciones.m_ruedo_opcion === 'Short';
          const v = valores[item.key] ?? '';
          return `
            <tr>
              <td class="num">${item.n}</td>
              <td class="med" style="padding:0;">
                <div style="padding:${paddingFila}; border-bottom:1px solid #111;">${item.label}</div>
                <div style="display:flex; font-size:10px;">
                  <div style="flex:1; padding:2px 4px; border-right:1px solid #111;">Pantalón</div>
                  <div style="width:26px; text-align:center; padding:2px; border-right:1px solid #111; font-weight:bold;">${esPantalon ? 'X' : ''}</div>
                  <div style="flex:1; padding:2px 4px; border-right:1px solid #111;">Short</div>
                  <div style="width:26px; text-align:center; padding:2px; font-weight:bold;">${esShort ? 'X' : ''}</div>
                </div>
              </td>
              <td class="val">${v}</td>
              <td class="val">${dividir(v, 2)}</td>
              <td class="val">${dividir(v, 4)}</td>
              <td class="val"></td>
            </tr>
          `;
        }

        const v = valores[item.key] ?? '';
        const nombreExtra = item.esAdicional ? adicionales[item.esAdicional] || '' : '';
        const labelMostrar = item.esAdicional
          ? `${item.label}<br/><span style="font-size:10px;">( ${nombreExtra || '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'} )</span>`
          : item.label;

        return `
          <tr>
            <td class="num">${item.n}</td>
            <td class="med">${labelMostrar}</td>
            <td class="val">${v}</td>
            <td class="val">${dividir(v, 2)}</td>
            <td class="val">${dividir(v, 4)}</td>
            <td class="val">${item.tieneSexta && v ? `1/6: ${dividir(v, 6)}` : ''}</td>
          </tr>
        `;
      })
      .join('');

    const w = window.open('', '_blank', 'width=850,height=1050');
    w.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medidas_${clienteSel.nombre}</title>
          <style>
            @page { size: letter portrait; margin: 0.35in 0.45in; }
            * { box-sizing: border-box; font-family: "Georgia", "Times New Roman", serif; color: #000; }
            body { margin: 0; padding: 0; }
            table { width: 100%; border-collapse: collapse; table-layout: fixed; }
            td, th { border: 1.2px solid #000; font-size: 11.5px; }
            .head-tbl td { padding: 4px 7px; }
            .head-lbl { font-weight: bold; font-size: 11.5px; width: 14%; }
            .logo-box { width: 22%; text-align: center; vertical-align: middle; font-size: 16px; font-weight: bold; letter-spacing: 1.5px; }
            th { font-weight: bold; font-size: 11px; padding: 5px 4px; text-align: center; background: #fff; }
            .num { width: 5%; text-align: center; font-style: italic; font-size: 10.5px; padding: ${paddingFila}; }
            .med { width: 33%; font-style: italic; padding: ${paddingFila}; }
            .val { width: 15.5%; text-align: center; font-weight: bold; font-size: 11.5px; padding: ${paddingFila}; }
            .foot-tbl td { padding: 6px 8px; font-weight: bold; font-style: italic; font-size: 11px; }
            .foot-val { font-style: normal; font-weight: bold; height: 26px; }
          </style>
        </head>
        <body>
          <table class="head-tbl">
            <tr>
              <td rowspan="4" class="logo-box">DAIELLAS</td>
              <td class="head-lbl">Nombre:</td>
              <td style="font-weight:bold;">${clienteSel.nombre || ''}</td>
            </tr>
            <tr>
              <td class="head-lbl">Dirección:</td>
              <td>${clienteSel.direccion || clienteSel.municipio || ''}</td>
            </tr>
            <tr>
              <td class="head-lbl">Teléfono:</td>
              <td>${clienteSel.telefono || ''}</td>
            </tr>
            <tr>
              <td class="head-lbl" style="vertical-align:top;">Código :<br/>Diseño:</td>
              <td style="height:44px; vertical-align:top;">${idMedidaActual || ''}${codigoDiseno ? ` — ${codigoDiseno}` : ''}</td>
            </tr>
          </table>

          <table style="border-top:none;">
            <thead>
              <tr>
                <th colspan="2" style="border-top:none; width:38%;">Medidas (${tituloGenero})</th>
                <th style="border-top:none; width:15.5%;">Medidas Normales</th>
                <th style="border-top:none; width:15.5%;">Mitades</th>
                <th style="border-top:none; width:15.5%;">Cuartas</th>
                <th style="border-top:none; width:15.5%;">Otras</th>
              </tr>
            </thead>
            <tbody>
              ${filasHTML}
            </tbody>
          </table>

          <table class="foot-tbl" style="border-top:none;">
            <tr>
              <td style="border-top:none; width:${fechaEntregaCot ? '50%' : '100%'};">Fecha de toma de medidas:</td>
              ${fechaEntregaCot ? `<td style="border-top:none; width:50%;">Fecha de entrega:</td>` : ''}
            </tr>
            <tr>
              <td class="foot-val">${fechaToma || ''}</td>
              ${fechaEntregaCot ? `<td class="foot-val">${fechaEntregaCot}</td>` : ''}
            </tr>
          </table>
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
            Formato oficial de Mujer (31) y Varón (22) con mitades, cuartas y sexta de cuello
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

      {/* Selector de cliente y formato */}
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
            <option value="Hombre">Varón / Hombre</option>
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
        {/* Fechas y diseño */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-0.5">
              Fecha de toma de medidas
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
              Diseño / Nota
            </label>
            <input
              type="text"
              placeholder="Ej. Vestido corte sirena"
              value={codigoDiseno}
              onChange={(e) => setCodigoDiseno(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-stone-300 rounded-xl text-sm"
            />
          </div>

          {fechaEntregaCot && (
            <div>
              <label className="block text-xs font-semibold text-amber-800 mb-0.5">
                Fecha de entrega (desde cotización)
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

        {/* Tabla en pantalla igual al formato manual */}
        <div className="overflow-x-auto border border-stone-300 rounded-xl">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-stone-100 border-b border-stone-300">
              <tr>
                <th className="p-2 w-8 text-center">#</th>
                <th className="p-2">Medidas ({esVaron ? 'Varón' : 'Mujer'})</th>
                <th className="p-2 text-center w-28">Normales</th>
                <th className="p-2 text-center w-24">Mitades</th>
                <th className="p-2 text-center w-24">Cuartas</th>
                <th className="p-2 text-center w-24">Otras</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {formatoActual.map((item) => {
                if (item.esManga) {
                  const mg = mangas[item.key] || { largo: '', puno: '' };
                  return (
                    <tr key={item.key}>
                      <td className="p-2 text-center text-stone-500">{item.n}</td>
                      <td className="p-2 font-medium">{item.label}</td>
                      <td className="p-2">
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            step="0.1"
                            placeholder="Largo"
                            value={mg.largo}
                            onChange={(e) => handleManga(item.key, 'largo', e.target.value)}
                            className="w-1/2 px-1.5 py-1 border border-stone-300 rounded text-center"
                          />
                          <input
                            type="number"
                            step="0.1"
                            placeholder="Puño"
                            value={mg.puno}
                            onChange={(e) => handleManga(item.key, 'puno', e.target.value)}
                            className="w-1/2 px-1.5 py-1 border border-stone-300 rounded text-center"
                          />
                        </div>
                      </td>
                      <td className="p-2 text-center text-stone-600">
                        {mg.largo || mg.puno
                          ? `${dividir(mg.largo, 2) || '—'} × ${dividir(mg.puno, 2) || '—'}`
                          : ''}
                      </td>
                      <td className="p-2 text-center text-stone-600">
                        {mg.largo || mg.puno
                          ? `${dividir(mg.largo, 4) || '—'} × ${dividir(mg.puno, 4) || '—'}`
                          : ''}
                      </td>
                      <td className="p-2 text-center"></td>
                    </tr>
                  );
                }

                if (item.esRuedo) {
                  const v = valores[item.key] ?? '';
                  return (
                    <tr key={item.key}>
                      <td className="p-2 text-center text-stone-500">{item.n}</td>
                      <td className="p-2">
                        <div className="font-medium">{item.label}</div>
                        <div className="flex gap-3 mt-1 text-[11px]">
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="radio"
                              name="ruedo_opcion"
                              checked={opciones.m_ruedo_opcion === 'Pantalon'}
                              onChange={() =>
                                setOpciones({ ...opciones, m_ruedo_opcion: 'Pantalon' })
                              }
                            />
                            Pantalón
                          </label>
                          <label className="flex items-center gap-1 cursor-pointer">
                            <input
                              type="radio"
                              name="ruedo_opcion"
                              checked={opciones.m_ruedo_opcion === 'Short'}
                              onChange={() =>
                                setOpciones({ ...opciones, m_ruedo_opcion: 'Short' })
                              }
                            />
                            Short
                          </label>
                        </div>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          step="0.1"
                          value={v}
                          onChange={(e) => handleValor(item.key, e.target.value)}
                          className="w-full px-2 py-1 border border-stone-300 rounded text-center"
                        />
                      </td>
                      <td className="p-2 text-center text-stone-600">{dividir(v, 2)}</td>
                      <td className="p-2 text-center text-stone-600">{dividir(v, 4)}</td>
                      <td className="p-2 text-center"></td>
                    </tr>
                  );
                }

                const v = valores[item.key] ?? '';
                return (
                  <tr key={item.key}>
                    <td className="p-2 text-center text-stone-500">{item.n}</td>
                    <td className="p-2 font-medium">
                      {item.label}
                      {item.esAdicional && (
                        <input
                          type="text"
                          placeholder="Especificar..."
                          value={adicionales[item.esAdicional] || ''}
                          onChange={(e) =>
                            setAdicionales({
                              ...adicionales,
                              [item.esAdicional]: e.target.value,
                            })
                          }
                          className="ml-2 px-1.5 py-0.5 border border-stone-300 rounded text-[11px] font-normal w-40"
                        />
                      )}
                    </td>
                    <td className="p-2">
                      <input
                        type="number"
                        step="0.1"
                        value={v}
                        onChange={(e) => handleValor(item.key, e.target.value)}
                        className="w-full px-2 py-1 border border-stone-300 rounded text-center"
                      />
                    </td>
                    <td className="p-2 text-center text-stone-600">{dividir(v, 2)}</td>
                    <td className="p-2 text-center text-stone-600">{dividir(v, 4)}</td>
                    <td className="p-2 text-center font-semibold text-amber-800">
                      {item.tieneSexta && v ? `1/6: ${dividir(v, 6)}` : ''}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
