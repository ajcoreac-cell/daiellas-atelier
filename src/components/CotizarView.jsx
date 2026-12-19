import React, { useState } from 'react';
import { supabase } from '../supabaseClient';
import { PROCESOS_COSTURA, calcularCostoEnvio } from '../constants';
import { Plus, Trash2, Save, Loader2 } from 'lucide-react';

export default function CotizarView({ clientes, insumos, recargar }) {
  const [idCliente, setIdCliente] = useState('');
  const [margenMO, setMargenMO] = useState(50);
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [retiroEnTaller, setRetiroEnTaller] = useState(false);

  // Prenda actual en edición
  const [nombrePrenda, setNombrePrenda] = useState('');
  const [horasMO, setHorasMO] = useState({});
  const [idInsumo, setIdInsumo] = useState('');
  const [colorInsumo, setColorInsumo] = useState('');
  const [cantidadInsumo, setCantidadInsumo] = useState('1');
  const [materialesActuales, setMaterialesActuales] = useState([]);

  // Prendas agregadas a la cotización
  const [prendasPedido, setPrendasPedido] = useState([]);
  const [guardando, setGuardando] = useState(false);

  const clienteObj = clientes.find((c) => c.id === idCliente);
  const municipio = clienteObj?.municipio || '';
  const direccion = clienteObj?.direccion || '';
  const insumoObj = insumos.find((i) => i.id === idInsumo);

  const totalMOActual = PROCESOS_COSTURA.reduce((acc, p) => {
    const h = parseFloat(horasMO[p.id]) || 0;
    return acc + h * p.tarifa;
  }, 0);

  const agregarMaterial = () => {
    if (!insumoObj) {
      alert('Selecciona un insumo.');
      return;
    }
    let cant = parseFloat(cantidadInsumo);
    if (isNaN(cant) || cant <= 0) {
      alert('Ingresa una cantidad válida.');
      return;
    }
    if (insumoObj.unidad === 'Unidades' || insumoObj.unidad === 'Conos') {
      cant = Math.round(cant);
    }
    const costoUnit = Number(insumoObj.costo_unitario) || 0;
    setMaterialesActuales([
      ...materialesActuales,
      {
        id: insumoObj.id,
        nombre: insumoObj.nombre,
        color: colorInsumo.trim() || 'N/A',
        proveedor: insumoObj.proveedor || 'N/A',
        unidad: insumoObj.unidad,
        cantidad: cant,
        costoUnitario: costoUnit,
        subtotal: cant * costoUnit,
      },
    ]);
    setColorInsumo('');
    setCantidadInsumo('1');
  };

  const eliminarMaterial = (idx) => {
    setMaterialesActuales(materialesActuales.filter((_, i) => i !== idx));
  };

  const guardarPrendaEnPedido = () => {
    if (!nombrePrenda.trim()) {
      alert('Ingresa el nombre de la prenda.');
      return;
    }
    if (materialesActuales.length === 0) {
      alert('Agrega al menos un material a esta prenda.');
      return;
    }

    const detalleMO = PROCESOS_COSTURA.map((p) => {
      const horas = parseFloat(horasMO[p.id]) || 0;
      return {
        id: p.id,
        nombre: p.nombre,
        tarifa: p.tarifa,
        horas,
        subtotal: horas * p.tarifa,
      };
    }).filter((m) => m.horas > 0);

    const totalMat = materialesActuales.reduce((acc, m) => acc + m.subtotal, 0);

    setPrendasPedido([
      ...prendasPedido,
      {
        nombrePieza: nombrePrenda.trim(),
        items: [...materialesActuales],
        detalleMO,
        totalMateriales: totalMat,
        totalManoObra: totalMOActual,
      },
    ]);

    setNombrePrenda('');
    setMaterialesActuales([]);
    setHorasMO({});
  };

  const eliminarPrenda = (idx) => {
    setPrendasPedido(prendasPedido.filter((_, i) => i !== idx));
  };

  // Totales globales
  const totalMatPedido = prendasPedido.reduce((acc, p) => acc + p.totalMateriales, 0);
  const totalMOPedido = prendasPedido.reduce((acc, p) => acc + p.totalManoObra, 0);
  const margenNum = parseFloat(margenMO) || 0;
  const gananciaLocal = totalMOPedido * (margenNum / 100);
  const costoEnvio = calcularCostoEnvio(municipio, retiroEnTaller);
  const granTotal = totalMatPedido + totalMOPedido + gananciaLocal + costoEnvio;

  const guardarCotizacionFinal = async () => {
    if (!clienteObj) {
      alert('Selecciona un cliente antes de guardar.');
      return;
    }
    if (prendasPedido.length === 0) {
      alert('Agrega al menos una prenda al pedido.');
      return;
    }

    setGuardando(true);
    const ahora = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const idCot = `COT-${ahora.getFullYear()}${pad(ahora.getMonth() + 1)}${pad(ahora.getDate())}-${pad(ahora.getHours())}${pad(ahora.getMinutes())}${pad(ahora.getSeconds())}`;

    const { error: errCot } = await supabase.from('cotizaciones').insert([
      {
        id_cotizacion: idCot,
        cliente: clienteObj.nombre,
        fecha: ahora.toISOString(),
        total_materiales: totalMatPedido,
        total_mo_base: totalMOPedido,
        margen_mo_porc: margenNum,
        ganancia_local: gananciaLocal,
        envio: costoEnvio,
        total_venta: granTotal,
        anticipo: 0,
        saldo_pendiente: granTotal,
        estado: 'Pendiente',
      },
    ]);

    if (errCot) {
      setGuardando(false);
      alert('Error al guardar cotización: ' + errCot.message);
      return;
    }

    const filasMat = [];
    const filasMO = [];
    prendasPedido.forEach((p) => {
      p.items.forEach((it) => {
        filasMat.push({
          id_cotizacion: idCot,
          prenda: p.nombrePieza,
          insumo: it.nombre,
          color: it.color,
          proveedor: it.proveedor,
          cantidad: it.cantidad,
          unidad: it.unidad,
          subtotal: it.subtotal,
        });
      });
      p.detalleMO.forEach((m) => {
        filasMO.push({
          id_cotizacion: idCot,
          prenda: p.nombrePieza,
          id_proceso: m.id,
          proceso: m.nombre,
          tarifa_hora: m.tarifa,
          horas: m.horas,
          pago_salario: m.subtotal,
        });
      });
    });

    if (filasMat.length > 0) await supabase.from('detalle_materiales').insert(filasMat);
    if (filasMO.length > 0) await supabase.from('detalle_mano_obra').insert(filasMO);

    setGuardando(false);
    alert(`¡Cotización registrada con éxito!\nCódigo: ${idCot}\nTotal: C$ ${granTotal.toFixed(2)}`);
    setPrendasPedido([]);
    if (recargar) recargar();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Nueva Cotización</h2>

      {/* Datos del cliente */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-stone-600 mb-1">Cliente</label>
          <select
            value={idCliente}
            onChange={(e) => setIdCliente(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">-- Selecciona cliente --</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">Municipio</label>
          <input
            readOnly
            value={municipio}
            className="w-full px-3 py-2 border border-stone-200 bg-stone-100 rounded-xl text-sm font-semibold"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Margen Local (% MO)
          </label>
          <input
            type="number"
            min="0"
            value={margenMO}
            onChange={(e) => setMargenMO(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>
        <div className="md:col-span-4">
          <label className="block text-xs font-semibold text-stone-600 mb-1">Dirección</label>
          <input
            readOnly
            value={direccion}
            className="w-full px-3 py-2 border border-stone-200 bg-stone-100 rounded-xl text-sm"
          />
        </div>
      </div>

      {/* Agregar prenda */}
      <div className="bg-white p-5 rounded-2xl border-2 border-stone-200 space-y-4">
        <h3 className="font-semibold text-stone-900">Agregar Prenda al Pedido</h3>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Nombre de la Prenda
          </label>
          <input
            type="text"
            placeholder="Ej: Falda ejecutiva, Blusa, Vestido de noche"
            value={nombrePrenda}
            onChange={(e) => setNombrePrenda(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>

        {/* Mano de obra */}
        <div>
          <h4 className="text-xs font-bold uppercase text-stone-500 mb-2">
            Mano de Obra (Horas por Etapa)
          </h4>
          <div className="overflow-x-auto border border-stone-200 rounded-xl">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 border-b border-stone-200">
                <tr>
                  <th className="p-2.5">Etapa / Proceso</th>
                  <th className="p-2.5">Tarifa/Hora</th>
                  <th className="p-2.5 w-28">Horas</th>
                  <th className="p-2.5 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {PROCESOS_COSTURA.map((p) => {
                  const h = parseFloat(horasMO[p.id]) || 0;
                  return (
                    <tr key={p.id}>
                      <td className="p-2.5 font-medium">{p.nombre}</td>
                      <td className="p-2.5">C$ {p.tarifa.toFixed(2)}</td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min="0"
                          step="0.25"
                          value={horasMO[p.id] ?? ''}
                          placeholder="0"
                          onChange={(e) => setHorasMO({ ...horasMO, [p.id]: e.target.value })}
                          className="w-24 px-2 py-1 border border-stone-300 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2.5 text-right font-semibold">
                        C$ {(h * p.tarifa).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Materiales */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold uppercase text-stone-500">Materiales de la Prenda</h4>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <select
              value={idInsumo}
              onChange={(e) => setIdInsumo(e.target.value)}
              className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-xl text-sm"
            >
              <option value="">-- Selecciona insumo --</option>
              {insumos.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nombre} - C$ {Number(i.costo_unitario).toFixed(2)} / {i.unidad}
                </option>
              ))}
            </select>
            <input
              placeholder="Color (ej: Azul marino)"
              value={colorInsumo}
              onChange={(e) => setColorInsumo(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min="0.01"
                step={insumoObj?.unidad === 'Unidades' || insumoObj?.unidad === 'Conos' ? '1' : '0.01'}
                value={cantidadInsumo}
                onChange={(e) => setCantidadInsumo(e.target.value)}
                placeholder={insumoObj?.unidad || 'Cant.'}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={agregarMaterial}
                className="bg-stone-700 hover:bg-stone-600 text-white px-3 rounded-xl flex items-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {materialesActuales.length > 0 && (
            <div className="overflow-x-auto border border-stone-200 rounded-xl">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    <th className="p-2.5">Material</th>
                    <th className="p-2.5">Color</th>
                    <th className="p-2.5">Cant.</th>
                    <th className="p-2.5 text-right">Subtotal</th>
                    <th className="p-2.5 w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {materialesActuales.map((m, idx) => (
                    <tr key={idx}>
                      <td className="p-2.5">{m.nombre}</td>
                      <td className="p-2.5">{m.color}</td>
                      <td className="p-2.5">
                        {m.cantidad} {m.unidad}
                      </td>
                      <td className="p-2.5 text-right">C$ {m.subtotal.toFixed(2)}</td>
                      <td className="p-2.5 text-right">
                        <button
                          onClick={() => eliminarMaterial(idx)}
                          className="text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={guardarPrendaEnPedido}
          className="w-full bg-amber-600 hover:bg-amber-500 text-white font-medium py-2.5 rounded-xl text-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Guardar Prenda en la Cotización
        </button>
      </div>

      {/* Prendas agregadas */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
        <h3 className="font-semibold text-stone-900">
          Prendas en esta Cotización ({prendasPedido.length})
        </h3>
        <div className="overflow-x-auto border border-stone-200 rounded-xl">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="p-2.5">Prenda</th>
                <th className="p-2.5">Materiales</th>
                <th className="p-2.5">Mano de Obra (Base)</th>
                <th className="p-2.5 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {prendasPedido.map((p, idx) => (
                <tr key={idx}>
                  <td className="p-2.5 font-medium">{p.nombrePieza}</td>
                  <td className="p-2.5">C$ {p.totalMateriales.toFixed(2)}</td>
                  <td className="p-2.5">C$ {p.totalManoObra.toFixed(2)}</td>
                  <td className="p-2.5 text-right">
                    <button
                      onClick={() => eliminarPrenda(idx)}
                      className="text-stone-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {prendasPedido.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-4 text-center text-stone-500">
                    No hay prendas añadidas todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
          <input
            type="checkbox"
            checked={retiroEnTaller}
            onChange={(e) => setRetiroEnTaller(e.target.checked)}
            className="w-4 h-4"
          />
          Retiro en taller (C$ 0 de envío)
        </label>

        {/* Totales */}
        <div className="bg-stone-50 border-l-4 border-stone-900 p-4 rounded-xl space-y-1 text-sm">
          <div className="flex justify-between">
            <span>Total Insumos / Materiales:</span>
            <span>C$ {totalMatPedido.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Mano de Obra Salarios (Base):</span>
            <span>C$ {totalMOPedido.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Ganancia Neta Local ({margenNum}%):</span>
            <span>C$ {gananciaLocal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Envío ({retiroEnTaller ? 'Retiro' : municipio || 'N/A'}):</span>
            <span>C$ {costoEnvio.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold text-stone-900 pt-2 border-t border-stone-300 mt-2">
            <span>Total Cotización:</span>
            <span>C$ {granTotal.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={guardarCotizacionFinal}
          disabled={guardando}
          className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {guardando ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Guardar Cotización Final
        </button>
      </div>
    </div>
  );
}
