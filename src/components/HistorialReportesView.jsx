import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import {
  Eye,
  Trash2,
  Save,
  Printer,
  Lock,
  FileSpreadsheet,
  X,
  Loader2,
  RefreshCw,
} from 'lucide-react';

const ETAPAS_PRODUCCION = [
  'Gestión y compras',
  'Diseño y patronaje',
  'Corte',
  'Confección',
  'Planchado',
  'Listo para entrega',
];

export default function HistorialReportesView({ cotizaciones, clientes, recargar }) {
  const [anticiposEdit, setAnticiposEdit] = useState({});
  const [guardandoId, setGuardandoId] = useState(null);

  // Modal detalle
  const [cotModal, setCotModal] = useState(null);
  const [subTab, setSubTab] = useState('factura');
  const [detalleMat, setDetalleMat] = useState([]);
  const [detalleMO, setDetalleMO] = useState([]);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  // Reportes mensuales
  const hoy = new Date();
  const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
  const [mesReporte, setMesReporte] = useState(mesActual);
  const [reporteMO, setReporteMO] = useState(null);
  const [cargandoReporte, setCargandoReporte] = useState(false);

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return '';
    return new Date(fechaIso).toLocaleDateString('es-NI');
  };

  const diasParaEntrega = (fechaStr) => {
    if (!fechaStr) return null;
    const fechaHoy = new Date();
    fechaHoy.setHours(0, 0, 0, 0);
    const entrega = new Date(`${fechaStr}T00:00:00`);
    return Math.ceil((entrega - fechaHoy) / (1000 * 60 * 60 * 24));
  };

  const guardarAnticipo = async (cot) => {
    const raw = anticiposEdit[cot.id_cotizacion];
    const nuevoAnticipo = Math.max(
      0,
      parseFloat(raw !== undefined ? raw : cot.anticipo) || 0
    );
    const totalVenta = Number(cot.total_venta) || 0;
    const nuevoSaldo = Math.max(0, totalVenta - nuevoAnticipo);

    let nuevoEstado = cot.estado || 'Pendiente';
    if (nuevoSaldo === 0 && nuevoAnticipo > 0 && nuevoEstado !== 'Cancelada') {
      nuevoEstado = 'Cobrado';
    }

    setGuardandoId(cot.id_cotizacion);
    const { error } = await supabase
      .from('cotizaciones')
      .update({
        anticipo: nuevoAnticipo,
        saldo_pendiente: nuevoSaldo,
        estado: nuevoEstado,
      })
      .eq('id_cotizacion', cot.id_cotizacion);

    setGuardandoId(null);
    if (error) {
      alert('Error al actualizar anticipo: ' + error.message);
    } else {
      alert(
        `Anticipo actualizado para ${cot.id_cotizacion}:\nAnticipo: C$ ${nuevoAnticipo.toFixed(2)}\nSaldo: C$ ${nuevoSaldo.toFixed(2)}\nEstado: ${nuevoEstado}`
      );
      recargar();
    }
  };

  const cambiarEstado = async (idCot, nuevoEstado) => {
    const { error } = await supabase
      .from('cotizaciones')
      .update({ estado: nuevoEstado })
      .eq('id_cotizacion', idCot);
    if (error) {
      alert('Error al cambiar estado: ' + error.message);
    } else {
      recargar();
    }
  };

  const cambiarEtapa = async (idCot, nuevaEtapa) => {
    const { error } = await supabase
      .from('cotizaciones')
      .update({ etapa_produccion: nuevaEtapa })
      .eq('id_cotizacion', idCot);
    if (error) {
      alert('Error al actualizar etapa: ' + error.message);
    } else {
      recargar();
    }
  };

  const eliminarCotizacion = async (cot) => {
    if ((cot.estado || '').toLowerCase() === 'cobrado') {
      alert('BLOQUEO DE SEGURIDAD: No se puede eliminar una cotización en estado "Cobrado".');
      return;
    }
    const ok = window.confirm(
      `¿Eliminar permanentemente la cotización ${cot.id_cotizacion} y todos sus detalles?`
    );
    if (!ok) return;

    await supabase.from('detalle_materiales').delete().eq('id_cotizacion', cot.id_cotizacion);
    await supabase.from('detalle_mano_obra').delete().eq('id_cotizacion', cot.id_cotizacion);
    const { error } = await supabase
      .from('cotizaciones')
      .delete()
      .eq('id_cotizacion', cot.id_cotizacion);

    if (error) {
      alert('Error al eliminar: ' + error.message);
    } else {
      recargar();
    }
  };

  const abrirDetalle = async (cot) => {
    setCotModal(cot);
    setSubTab('factura');
    setCargandoDetalle(true);
    setDetalleMat([]);
    setDetalleMO([]);

    const [matRes, moRes] = await Promise.all([
      supabase.from('detalle_materiales').select('*').eq('id_cotizacion', cot.id_cotizacion),
      supabase.from('detalle_mano_obra').select('*').eq('id_cotizacion', cot.id_cotizacion),
    ]);

    if (matRes.data) setDetalleMat(matRes.data);
    if (moRes.data) setDetalleMO(moRes.data);
    setCargandoDetalle(false);
  };

  // =========================================================================
  // REPORTES MENSUALES (SOLO ESTADO "COBRADO")
  // =========================================================================
  const filtrarCobradasDelMes = () => {
    return cotizaciones.filter((c) => {
      if ((c.estado || '').toLowerCase() !== 'cobrado') return false;
      if (!c.fecha) return false;
      return String(c.fecha).slice(0, 7) === mesReporte;
    });
  };

  const verReporteManoObra = async () => {
    const cobradas = filtrarCobradasDelMes();
    if (cobradas.length === 0) {
      setReporteMO({ vacio: true });
      return;
    }

    setCargandoReporte(true);
    const ids = cobradas.map((c) => c.id_cotizacion);
    const { data: moData } = await supabase
      .from('detalle_mano_obra')
      .select('*')
      .in('id_cotizacion', ids);

    const etapasMap = {};
    let totalSalarios = 0;
    (moData || []).forEach((m) => {
      const etapa = m.proceso || 'Etapa general';
      const tarifa = Number(m.tarifa_hora) || 0;
      const horas = Number(m.horas) || 0;
      const pago = Number(m.pago_salario) || horas * tarifa;
      if (!etapasMap[etapa]) {
        etapasMap[etapa] = { etapa, tarifaHora: tarifa, horasTotales: 0, totalSalario: 0 };
      }
      etapasMap[etapa].horasTotales += horas;
      etapasMap[etapa].totalSalario += pago;
      totalSalarios += pago;
    });

    const totalFacturado = cobradas.reduce((a, c) => a + (Number(c.total_venta) || 0), 0);
    const gananciaLocal = cobradas.reduce((a, c) => a + (Number(c.ganancia_local) || 0), 0);

    setReporteMO({
      vacio: false,
      cantPedidos: cobradas.length,
      totalFacturado,
      totalSalarios,
      gananciaLocal,
      etapas: Object.values(etapasMap),
    });
    setCargandoReporte(false);
  };

  const generarPDFInsumos = async () => {
    const cobradas = filtrarCobradasDelMes();
    if (cobradas.length === 0) {
      alert(`No hay pedidos cobrados en el periodo ${mesReporte}.`);
      return;
    }

    const ids = cobradas.map((c) => c.id_cotizacion);
    const { data: matData } = await supabase
      .from('detalle_materiales')
      .select('*')
      .in('id_cotizacion', ids);

    const consolidado = {};
    let totalInversion = 0;
    (matData || []).forEach((m) => {
      const clave = `${m.insumo}__${m.color}__${m.unidad}`;
      if (!consolidado[clave]) {
        consolidado[clave] = {
          insumo: m.insumo || 'Insumo',
          color: m.color || 'N/A',
          proveedor: m.proveedor || 'N/A',
          unidad: m.unidad || '',
          cantidad: 0,
          costoTotal: 0,
        };
      }
      consolidado[clave].cantidad += Number(m.cantidad) || 0;
      consolidado[clave].costoTotal += Number(m.subtotal) || 0;
      totalInversion += Number(m.subtotal) || 0;
    });

    const filas = Object.values(consolidado)
      .map(
        (it, i) => `
        <tr>
          <td style="text-align:center;">${i + 1}</td>
          <td><strong>${it.insumo}</strong></td>
          <td>${it.color}</td>
          <td>${it.proveedor}</td>
          <td style="text-align:center;">${it.cantidad.toFixed(2)} ${it.unidad}</td>
          <td style="text-align:right;">C$ ${it.costoTotal.toFixed(2)}</td>
        </tr>`
      )
      .join('');

    const w = window.open('', '_blank', 'width=900,height=700');
    w.document.write(`
      <html>
        <head>
          <title>Compras_Insumos_${mesReporte}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #222; }
            h2 { color: #b45309; margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 14px; }
            th, td { border: 1px solid #ddd; padding: 8px; font-size: 13px; }
            th { background: #f5f5f4; }
          </style>
        </head>
        <body>
          <h2>DAIELLAS - Compras de Insumos Consolidadas</h2>
          <div><strong>Periodo:</strong> ${mesReporte} | <strong>Pedidos Cobrados:</strong> ${cobradas.length}</div>
          <table>
            <thead>
              <tr><th>#</th><th>Insumo</th><th>Color</th><th>Proveedor</th><th>Cantidad</th><th>Total Invertido</th></tr>
            </thead>
            <tbody>${filas}</tbody>
          </table>
          <h3 style="text-align:right; margin-top:14px;">Inversión Total: C$ ${totalInversion.toFixed(2)}</h3>
        </body>
      </html>
    `);
    w.document.close();
    w.focus();
    setTimeout(() => {
      w.print();
      w.close();
    }, 350);
  };

  // Cálculos para el modal abierto
  const prendasDict = {};
  if (cotModal) {
    detalleMat.forEach((it) => {
      if (!prendasDict[it.prenda]) prendasDict[it.prenda] = { mat: 0, mo: 0 };
      prendasDict[it.prenda].mat += Number(it.subtotal) || 0;
    });
    detalleMO.forEach((m) => {
      if (!prendasDict[m.prenda]) prendasDict[m.prenda] = { mat: 0, mo: 0 };
      prendasDict[m.prenda].mo += Number(m.pago_salario) || 0;
    });
  }
  const margenModal = cotModal ? Number(cotModal.margen_mo_porc) || 50 : 50;
  const factorMargen = 1 + margenModal / 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-serif font-bold">Historial de Cotizaciones</h2>
        <button
          onClick={recargar}
          className="bg-stone-900 hover:bg-stone-800 text-white px-3.5 py-2 rounded-xl text-sm flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4" /> Actualizar
        </button>
      </div>

      {/* Tabla principal */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">Código</th>
              <th className="p-3">Cliente</th>
              <th className="p-3">Fecha / Entrega</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-center">Anticipo (C$)</th>
              <th className="p-3 text-right">Saldo</th>
              <th className="p-3 text-center">Estado / Etapa</th>
              <th className="p-3 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {cotizaciones.map((cot) => {
              const esCobrado = (cot.estado || '').toLowerCase() === 'cobrado';
              const esAprobada = (cot.estado || '') === 'Aprobada';
              const saldo = Number(cot.saldo_pendiente) || 0;
              const valAnticipo =
                anticiposEdit[cot.id_cotizacion] !== undefined
                  ? anticiposEdit[cot.id_cotizacion]
                  : Number(cot.anticipo || 0).toFixed(2);

              return (
                <tr key={cot.id_cotizacion}>
                  <td className="p-3 font-mono text-xs text-stone-500">{cot.id_cotizacion}</td>
                  <td className="p-3 font-medium">{cot.cliente}</td>
                  <td className="p-3 text-xs">
                    <div>{formatearFecha(cot.fecha)}</div>
                    {cot.fecha_entrega && (() => {
                      const d = diasParaEntrega(cot.fecha_entrega);
                      let color = 'text-stone-500';
                      let etiqueta = '';
                      if (!esCobrado && (cot.estado || '') !== 'Cancelada') {
                        if (d < 0) {
                          color = 'text-red-700 font-bold';
                          etiqueta = `(Vencida hace ${Math.abs(d)}d)`;
                        } else if (d === 0) {
                          color = 'text-red-600 font-bold';
                          etiqueta = '(¡ENTREGA HOY!)';
                        } else if (d <= 3) {
                          color = 'text-amber-700 font-bold';
                          etiqueta = `(En ${d} día${d === 1 ? '' : 's'})`;
                        }
                      }
                      return (
                        <div className={`text-[11px] mt-0.5 ${color}`}>
                          Entrega: {cot.fecha_entrega} {etiqueta}
                        </div>
                      );
                    })()}
                  </td>
                  <td className="p-3 text-right font-semibold">
                    C$ {Number(cot.total_venta || 0).toFixed(2)}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        disabled={esCobrado}
                        value={valAnticipo}
                        onChange={(e) =>
                          setAnticiposEdit({
                            ...anticiposEdit,
                            [cot.id_cotizacion]: e.target.value,
                          })
                        }
                        className="w-24 px-2 py-1 border border-stone-300 rounded-lg text-right text-xs font-semibold disabled:bg-stone-100"
                      />
                      {!esCobrado && (
                        <button
                          onClick={() => guardarAnticipo(cot)}
                          disabled={guardandoId === cot.id_cotizacion}
                          title="Guardar anticipo"
                          className="bg-emerald-700 hover:bg-emerald-600 text-white p-1.5 rounded-lg"
                        >
                          {guardandoId === cot.id_cotizacion ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Save className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                  <td
                    className={`p-3 text-right font-bold ${
                      saldo > 0 ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    C$ {saldo.toFixed(2)}
                  </td>
                  <td className="p-3 text-center">
                    <select
                      value={cot.estado || 'Pendiente'}
                      onChange={(e) => cambiarEstado(cot.id_cotizacion, e.target.value)}
                      className="px-2 py-1 rounded-lg text-xs font-semibold border border-stone-300 bg-white w-full"
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="Aprobada">Aprobada</option>
                      <option value="Cobrado">Cobrado</option>
                      <option value="Cancelada">Cancelada</option>
                    </select>
                    {esAprobada && (
                      <select
                        value={cot.etapa_produccion || 'Gestión y compras'}
                        onChange={(e) => cambiarEtapa(cot.id_cotizacion, e.target.value)}
                        className="mt-1.5 block w-full px-2 py-1 rounded-lg text-[11px] font-semibold border border-amber-300 bg-amber-50 text-amber-900"
                      >
                        {ETAPAS_PRODUCCION.map((et) => (
                          <option key={et} value={et}>
                            {et}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => abrirDetalle(cot)}
                        className="bg-stone-800 hover:bg-stone-700 text-white px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> Ver
                      </button>
                      {esCobrado ? (
                        <Lock className="w-4 h-4 text-emerald-700" title="Protegida: cobrada" />
                      ) : (
                        <button
                          onClick={() => eliminarCotizacion(cot)}
                          className="text-stone-400 hover:text-red-600 p-1"
                          title="Eliminar cotización"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {cotizaciones.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-stone-500">
                  No hay cotizaciones registradas todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Reportes Mensuales */}
      <div className="bg-white p-5 rounded-2xl border-2 border-emerald-700/30 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
          <div>
            <h3 className="text-lg font-serif font-bold text-emerald-800">
              Reportes Mensuales (Pedidos Cobrados)
            </h3>
            <p className="text-xs text-stone-500">
              Mano de obra/ganancias en pantalla e insumos consolidados en PDF
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="month"
              value={mesReporte}
              onChange={(e) => setMesReporte(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm font-semibold"
            />
            <button
              onClick={verReporteManoObra}
              className="bg-stone-900 hover:bg-stone-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
            >
              {cargandoReporte ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5" />
              )}
              Ver Mano de Obra y Ganancias
            </button>
            <button
              onClick={generarPDFInsumos}
              className="bg-amber-600 hover:bg-amber-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> PDF Compras Insumos
            </button>
          </div>
        </div>

        {reporteMO?.vacio && (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
            No se encontraron cotizaciones con estado <strong>Cobrado</strong> en{' '}
            <strong>{mesReporte}</strong>.
          </p>
        )}

        {reporteMO && !reporteMO.vacio && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl border border-stone-200 bg-stone-50">
                <p className="text-xs text-stone-500 uppercase font-semibold">Pedidos Cobrados</p>
                <p className="text-2xl font-bold mt-1">{reporteMO.cantPedidos}</p>
              </div>
              <div className="p-4 rounded-xl border border-stone-200 bg-stone-50">
                <p className="text-xs text-stone-500 uppercase font-semibold">Total Cobrado</p>
                <p className="text-2xl font-bold mt-1">
                  C$ {reporteMO.totalFacturado.toFixed(2)}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-stone-200 bg-stone-50">
                <p className="text-xs text-stone-500 uppercase font-semibold">Nómina Salarios</p>
                <p className="text-2xl font-bold mt-1">
                  C$ {reporteMO.totalSalarios.toFixed(2)}
                </p>
              </div>
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50">
                <p className="text-xs text-emerald-800 uppercase font-semibold">
                  Ganancia Neta Local
                </p>
                <p className="text-2xl font-bold mt-1 text-emerald-800">
                  C$ {reporteMO.gananciaLocal.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    <th className="p-2.5">Etapa / Proceso</th>
                    <th className="p-2.5 text-center">Tarifa/Hora</th>
                    <th className="p-2.5 text-center">Horas Totales</th>
                    <th className="p-2.5 text-right">Salario a Pagar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {reporteMO.etapas.map((e) => (
                    <tr key={e.etapa}>
                      <td className="p-2.5 font-medium">{e.etapa}</td>
                      <td className="p-2.5 text-center">C$ {e.tarifaHora.toFixed(2)}</td>
                      <td className="p-2.5 text-center font-semibold">
                        {e.horasTotales.toFixed(2)} hrs
                      </td>
                      <td className="p-2.5 text-right font-semibold">
                        C$ {e.totalSalario.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal Detalle Completo */}
      {cotModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="text-lg font-serif font-bold">
                  Cotización {cotModal.id_cotizacion}
                </h3>
                <p className="text-xs text-stone-500">
                  {cotModal.cliente} · {formatearFecha(cotModal.fecha)} · {cotModal.estado}
                  {cotModal.fecha_entrega ? ` · Entrega: ${cotModal.fecha_entrega}` : ''}
                </p>
              </div>
              <button
                onClick={() => setCotModal(null)}
                className="text-stone-400 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2">
              {[
                { id: 'factura', label: 'Factura Prenda' },
                { id: 'mo', label: 'Salarios y Ganancia' },
                { id: 'mat', label: 'Insumos' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSubTab(t.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${
                    subTab === t.id
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-stone-50 text-stone-700 border-stone-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {cargandoDetalle ? (
              <p className="text-sm text-stone-500 flex items-center gap-2 py-6 justify-center">
                <Loader2 className="w-4 h-4 animate-spin" /> Cargando detalles...
              </p>
            ) : (
              <>
                {subTab === 'factura' && (
                  <div className="space-y-3">
                    <table className="w-full text-sm text-left border border-stone-200">
                      <thead className="bg-stone-50">
                        <tr>
                          <th className="p-2.5">Prenda</th>
                          <th className="p-2.5 text-right">Precio Unit. (C$)</th>
                          <th className="p-2.5 text-right">Total (C$)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {Object.entries(prendasDict).map(([nombre, p]) => {
                          const val = p.mat + p.mo * factorMargen;
                          return (
                            <tr key={nombre}>
                              <td className="p-2.5 font-medium">{nombre}</td>
                              <td className="p-2.5 text-right">C$ {val.toFixed(2)}</td>
                              <td className="p-2.5 text-right font-semibold">
                                C$ {val.toFixed(2)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div className="text-sm space-y-1 text-right">
                      <div>Envío: <strong>C$ {Number(cotModal.envio || 0).toFixed(2)}</strong></div>
                      <div className="text-base font-bold">
                        Total: C$ {Number(cotModal.total_venta || 0).toFixed(2)}
                      </div>
                      <div className="text-emerald-700">
                        Anticipo: - C$ {Number(cotModal.anticipo || 0).toFixed(2)}
                      </div>
                      <div className="text-red-600 font-bold">
                        Saldo Pendiente: C$ {Number(cotModal.saldo_pendiente || 0).toFixed(2)}
                      </div>
                    </div>
                  </div>
                )}

                {subTab === 'mo' && (
                  <div className="space-y-3">
                    <table className="w-full text-sm text-left border border-stone-200">
                      <thead className="bg-stone-50">
                        <tr>
                          <th className="p-2.5">Prenda</th>
                          <th className="p-2.5">Etapa</th>
                          <th className="p-2.5 text-center">Horas</th>
                          <th className="p-2.5 text-right">Salario</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {detalleMO.map((m, i) => (
                          <tr key={i}>
                            <td className="p-2.5">{m.prenda}</td>
                            <td className="p-2.5 font-medium">{m.proceso}</td>
                            <td className="p-2.5 text-center">{Number(m.horas).toFixed(2)}</td>
                            <td className="p-2.5 text-right font-semibold">
                              C$ {Number(m.pago_salario).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="bg-emerald-50 border-l-4 border-emerald-700 p-3 rounded-lg text-sm">
                      <div>Total Salarios Base: <strong>C$ {Number(cotModal.total_mo_base || 0).toFixed(2)}</strong></div>
                      <div>Margen Local: <strong>{margenModal}%</strong></div>
                      <div className="font-bold text-emerald-800">
                        Ganancia Neta Local: C$ {Number(cotModal.ganancia_local || 0).toFixed(2)}
                      </div>
                    </div>
                  </div>
                )}

                {subTab === 'mat' && (
                  <table className="w-full text-sm text-left border border-stone-200">
                    <thead className="bg-stone-50">
                      <tr>
                        <th className="p-2.5">Insumo</th>
                        <th className="p-2.5">Color</th>
                        <th className="p-2.5">Proveedor</th>
                        <th className="p-2.5 text-center">Cantidad</th>
                        <th className="p-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {detalleMat.map((it, i) => (
                        <tr key={i}>
                          <td className="p-2.5 font-medium">{it.insumo}</td>
                          <td className="p-2.5">{it.color}</td>
                          <td className="p-2.5">{it.proveedor}</td>
                          <td className="p-2.5 text-center">
                            {it.cantidad} {it.unidad}
                          </td>
                          <td className="p-2.5 text-right font-semibold">
                            C$ {Number(it.subtotal).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
