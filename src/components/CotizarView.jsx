import React, { useState, useMemo } from 'react';
import { supabase } from '../supabaseClient';
import { PROCESOS_COSTURA } from '../constants';
import { Plus, Trash2, Save, Loader2, X } from 'lucide-react';

const CATEGORIAS_INSUMOS = [
  'Telas y fibras',
  'Hilos y cintas',
  'Avíos funcionales',
  'Abalorios',
];

export default function CotizarView({ clientes, insumos, recargar }) {
  // Datos generales del pedido
  const [cliente, setCliente] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [margenMO, setMargenMO] = useState(50);
  const [envio, setEnvio] = useState(0);
  const [anticipo, setAnticipo] = useState(0);
  const [guardando, setGuardando] = useState(false);

  // Prenda actual en armado
  const [nombrePrenda, setNombrePrenda] = useState('');
  const [idInsumoSel, setIdInsumoSel] = useState('');
  const [colorInsumo, setColorInsumo] = useState('');
  const [cantInsumo, setCantInsumo] = useState('');
  const [materialesPrenda, setMaterialesPrenda] = useState([]);
  const [horasMO, setHorasMO] = useState({});

  // Lista de prendas agregadas a esta cotización
  const [prendas, setPrendas] = useState([]);

  // Modal para crear un insumo nuevo sin salir de la cotización
  const [mostrarNuevoInsumo, setMostrarNuevoInsumo] = useState(false);
  const [guardandoInsumo, setGuardandoInsumo] = useState(false);
  const [nuevoInsumo, setNuevoInsumo] = useState({
    nombre: '',
    categoria: 'Telas y fibras',
    unidad: 'Yardas',
    costo_unitario: '',
    proveedor: '',
  });

  const clientesOrdenados = useMemo(
    () => [...clientes].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '')),
    [clientes]
  );

  const insumosOrdenados = useMemo(
    () => [...insumos].sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '')),
    [insumos]
  );

  const insumoSeleccionado = insumos.find((i) => i.id === idInsumoSel);

  const crearInsumoRapido = async (e) => {
    e.preventDefault();
    if (!nuevoInsumo.nombre.trim()) return;
    setGuardandoInsumo(true);
    const id = `INS-${Math.floor(1000 + Math.random() * 9000)}`;
    const datos = {
      id,
      nombre: nuevoInsumo.nombre.trim(),
      categoria: nuevoInsumo.categoria,
      unidad: nuevoInsumo.unidad,
      costo_unitario: Number(nuevoInsumo.costo_unitario) || 0,
      proveedor: nuevoInsumo.proveedor.trim() || null,
    };

    const { error } = await supabase.from('insumos').insert([datos]);
    setGuardandoInsumo(false);

    if (error) {
      alert('Error al crear el insumo: ' + error.message);
      return;
    }

    await recargar();
    setIdInsumoSel(id);
    setNuevoInsumo({
      nombre: '',
      categoria: 'Telas y fibras',
      unidad: 'Yardas',
      costo_unitario: '',
      proveedor: '',
    });
    setMostrarNuevoInsumo(false);
  };

  const agregarMaterialAPrenda = () => {
    if (!insumoSeleccionado) {
      alert('Selecciona un insumo.');
      return;
    }
    const cantidad = parseFloat(cantInsumo);
    if (isNaN(cantidad) || cantidad <= 0) {
      alert('Ingresa una cantidad válida mayor a 0.');
      return;
    }
    const costoUnit = Number(insumoSeleccionado.costo_unitario) || 0;
    setMaterialesPrenda([
      ...materialesPrenda,
      {
        insumo: insumoSeleccionado.nombre,
        color: colorInsumo.trim() || 'N/A',
        proveedor: insumoSeleccionado.proveedor || 'N/A',
        unidad: insumoSeleccionado.unidad || '',
        cantidad,
        costo_unitario: costoUnit,
        subtotal: cantidad * costoUnit,
      },
    ]);
    setIdInsumoSel('');
    setColorInsumo('');
    setCantInsumo('');
  };

  const quitarMaterialPrenda = (idx) => {
    setMaterialesPrenda(materialesPrenda.filter((_, i) => i !== idx));
  };

  const agregarPrendaACotizacion = () => {
    const nombre = nombrePrenda.trim();
    if (!nombre) {
      alert('Escribe el nombre de la prenda o pieza.');
      return;
    }
    const manoObraPrenda = PROCESOS_COSTURA.map((p) => {
      const h = parseFloat(horasMO[p.id]) || 0;
      return {
        id_proceso: p.id,
        proceso: p.nombre,
        tarifa_hora: p.tarifa,
        horas: h,
        pago_salario: h * p.tarifa,
      };
    }).filter((m) => m.horas > 0);

    if (materialesPrenda.length === 0 && manoObraPrenda.length === 0) {
      alert('Agrega al menos un material o una etapa de mano de obra a la prenda.');
      return;
    }

    const totalMat = materialesPrenda.reduce((a, m) => a + m.subtotal, 0);
    const totalMO = manoObraPrenda.reduce((a, m) => a + m.pago_salario, 0);

    setPrendas([
      ...prendas,
      {
        nombre,
        materiales: materialesPrenda,
        manoObra: manoObraPrenda,
        totalMat,
        totalMO,
      },
    ]);

    setNombrePrenda('');
    setMaterialesPrenda([]);
    setHorasMO({});
  };

  const quitarPrenda = (idx) => {
    setPrendas(prendas.filter((_, i) => i !== idx));
  };

  // Totales globales de la cotización
  const totalMateriales = prendas.reduce((a, p) => a + p.totalMat, 0);
  const totalMOBase = prendas.reduce((a, p) => a + p.totalMO, 0);
  const margenNum = parseFloat(margenMO) || 0;
  const gananciaLocal = totalMOBase * (margenNum / 100);
  const envioNum = parseFloat(envio) || 0;
  const totalVenta = totalMateriales + totalMOBase + gananciaLocal + envioNum;
  const anticipoNum = Math.max(0, parseFloat(anticipo) || 0);
  const saldoPendiente = Math.max(0, totalVenta - anticipoNum);

  const generarCodigoCot = () => {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `COT-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(
      d.getHours()
    )}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  };

  const guardarCotizacionFinal = async (e) => {
    e.preventDefault();
    if (!cliente.trim()) {
      alert('Selecciona o escribe el nombre del cliente.');
      return;
    }
    if (!fechaEntrega) {
      alert('Selecciona la fecha de entrega del pedido.');
      return;
    }
    if (prendas.length === 0) {
      alert('Agrega al menos una prenda a la cotización antes de guardar.');
      return;
    }

    const idCot = generarCodigoCot();
    const estadoInicial =
      saldoPendiente === 0 && anticipoNum > 0 ? 'Cobrado' : 'Pendiente';

    setGuardando(true);
    try {
      const { error: errCot } = await supabase.from('cotizaciones').insert([
        {
          id_cotizacion: idCot,
          cliente: cliente.trim(),
          fecha: new Date().toISOString(),
          fecha_entrega: fechaEntrega,
          etapa_produccion: 'Gestión y compras',
          total_materiales: totalMateriales,
          total_mo_base: totalMOBase,
          margen_mo_porc: margenNum,
          ganancia_local: gananciaLocal,
          envio: envioNum,
          total_venta: totalVenta,
          anticipo: anticipoNum,
          saldo_pendiente: saldoPendiente,
          estado: estadoInicial,
        },
      ]);

      if (errCot) throw errCot;

      const filasMat = [];
      const filasMO = [];
      prendas.forEach((p) => {
        p.materiales.forEach((m) => {
          filasMat.push({
            id_cotizacion: idCot,
            prenda: p.nombre,
            insumo: m.insumo,
            color: m.color,
            proveedor: m.proveedor,
            cantidad: m.cantidad,
            unidad: m.unidad,
            subtotal: m.subtotal,
          });
        });
        p.manoObra.forEach((mo) => {
          filasMO.push({
            id_cotizacion: idCot,
            prenda: p.nombre,
            id_proceso: mo.id_proceso,
            proceso: mo.proceso,
            tarifa_hora: mo.tarifa_hora,
            horas: mo.horas,
            pago_salario: mo.pago_salario,
          });
        });
      });

      if (filasMat.length > 0) {
        const { error: errMat } = await supabase
          .from('detalle_materiales')
          .insert(filasMat);
        if (errMat) throw errMat;
      }

      if (filasMO.length > 0) {
        const { error: errMO } = await supabase
          .from('detalle_mano_obra')
          .insert(filasMO);
        if (errMO) throw errMO;
      }

      alert(`Cotización ${idCot} guardada correctamente.`);
      setCliente('');
      setFechaEntrega('');
      setEnvio(0);
      setAnticipo(0);
      setMargenMO(50);
      setPrendas([]);
      setNombrePrenda('');
      setMaterialesPrenda([]);
      setHorasMO({});
      recargar();
    } catch (err) {
      alert('Error al guardar la cotización: ' + err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Nueva Cotización</h2>

      {/* Datos generales */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Cliente
          </label>
          <input
            list="lista-clientes-cot"
            placeholder="Seleccionar o escribir cliente..."
            value={cliente}
            onChange={(e) => setCliente(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
          <datalist id="lista-clientes-cot">
            {clientesOrdenados.map((c) => (
              <option key={c.id} value={c.nombre} />
            ))}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Fecha de Entrega
          </label>
          <input
            type="date"
            required
            value={fechaEntrega}
            onChange={(e) => setFechaEntrega(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm font-medium"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Margen Mano de Obra (%)
          </label>
          <input
            type="number"
            min="0"
            step="1"
            value={margenMO}
            onChange={(e) => setMargenMO(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Costo de Envío (C$)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={envio}
            onChange={(e) => setEnvio(e.target.value)}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>
      </div>

      {/* Armador de prenda */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4">
        <h3 className="font-serif font-bold text-lg text-stone-900">
          Agregar Prenda / Pieza
        </h3>

        <input
          placeholder="Nombre de la prenda (ej. Vestido de fiesta, Blazer, Pantalón)"
          value={nombrePrenda}
          onChange={(e) => setNombrePrenda(e.target.value)}
          className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />

        {/* Materiales de la prenda */}
        <div className="space-y-2.5 border-t border-stone-100 pt-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase text-stone-500">Materiales</p>
            <button
              type="button"
              onClick={() => setMostrarNuevoInsumo(true)}
              className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Crear insumo nuevo
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
            <select
              value={idInsumoSel}
              onChange={(e) => setIdInsumoSel(e.target.value)}
              className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-xl text-sm"
            >
              <option value="">Seleccionar insumo...</option>
              {insumosOrdenados.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nombre} — C$ {Number(i.costo_unitario).toFixed(2)}/{i.unidad}
                </option>
              ))}
            </select>
            <input
              placeholder="Color"
              value={colorInsumo}
              onChange={(e) => setColorInsumo(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder={insumoSeleccionado ? `Cant. (${insumoSeleccionado.unidad})` : 'Cantidad'}
              value={cantInsumo}
              onChange={(e) => setCantInsumo(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <button
              type="button"
              onClick={agregarMaterialAPrenda}
              className="bg-stone-800 hover:bg-stone-700 text-white rounded-xl px-3 py-2 text-sm font-medium flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" /> Material
            </button>
          </div>

          {materialesPrenda.length > 0 && (
            <div className="border border-stone-200 rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    <th className="p-2">Insumo</th>
                    <th className="p-2">Color</th>
                    <th className="p-2">Cantidad</th>
                    <th className="p-2 text-right">Subtotal</th>
                    <th className="p-2 w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {materialesPrenda.map((m, i) => (
                    <tr key={i}>
                      <td className="p-2 font-medium">{m.insumo}</td>
                      <td className="p-2">{m.color}</td>
                      <td className="p-2">
                        {m.cantidad} {m.unidad}
                      </td>
                      <td className="p-2 text-right font-semibold">
                        C$ {m.subtotal.toFixed(2)}
                      </td>
                      <td className="p-2 text-right">
                        <button
                          type="button"
                          onClick={() => quitarMaterialPrenda(i)}
                          className="text-stone-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Mano de obra de la prenda */}
        <div className="space-y-2.5 border-t border-stone-100 pt-3">
          <p className="text-xs font-bold uppercase text-stone-500">
            Mano de Obra (horas por etapa)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
            {PROCESOS_COSTURA.map((p) => (
              <div
                key={p.id}
                className="border border-stone-200 rounded-xl p-2.5 bg-stone-50"
              >
                <p className="text-xs font-semibold text-stone-800 truncate">{p.nombre}</p>
                <p className="text-[11px] text-stone-500 mb-1">
                  C$ {p.tarifa.toFixed(2)}/hr
                </p>
                <input
                  type="number"
                  min="0"
                  step="0.25"
                  placeholder="Horas"
                  value={horasMO[p.id] ?? ''}
                  onChange={(e) => setHorasMO({ ...horasMO, [p.id]: e.target.value })}
                  className="w-full px-2 py-1 border border-stone-300 rounded-lg text-xs bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={agregarPrendaACotizacion}
          className="w-full bg-stone-900 hover:bg-stone-800 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Añadir esta prenda a la cotización
        </button>
      </div>

      {/* Prendas agregadas y resumen final */}
      {prendas.length > 0 && (
        <form
          onSubmit={guardarCotizacionFinal}
          className="bg-white p-5 rounded-2xl border-2 border-emerald-700/30 space-y-4"
        >
          <h3 className="font-serif font-bold text-lg text-emerald-900">
            Resumen de la Cotización ({prendas.length}{' '}
            {prendas.length === 1 ? 'prenda' : 'prendas'})
          </h3>

          <div className="space-y-2">
            {prendas.map((p, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl border border-stone-200 bg-stone-50 text-sm"
              >
                <div>
                  <p className="font-semibold text-stone-900">{p.nombre}</p>
                  <p className="text-xs text-stone-500">
                    Materiales: C$ {p.totalMat.toFixed(2)} · Mano de obra: C${' '}
                    {p.totalMO.toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => quitarPrenda(idx)}
                  className="text-stone-400 hover:text-red-600 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm pt-2 border-t border-stone-200">
            <div>
              <p className="text-xs text-stone-500">Total Materiales</p>
              <p className="font-bold">C$ {totalMateriales.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Mano de Obra Base</p>
              <p className="font-bold">C$ {totalMOBase.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Ganancia Local ({margenNum}%)</p>
              <p className="font-bold text-emerald-700">C$ {gananciaLocal.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Total Venta (con envío)</p>
              <p className="text-lg font-bold text-stone-900">
                C$ {totalVenta.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2 border-t border-stone-200">
            <div className="w-full md:w-56">
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Anticipo inicial (C$)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={anticipo}
                onChange={(e) => setAnticipo(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm font-semibold"
              />
            </div>

            <div className="text-right">
              <p className="text-xs text-stone-500">Saldo Pendiente</p>
              <p
                className={`text-xl font-bold ${
                  saldoPendiente > 0 ? 'text-red-600' : 'text-emerald-700'
                }`}
              >
                C$ {saldoPendiente.toFixed(2)}
              </p>
            </div>

            <button
              type="submit"
              disabled={guardando}
              className="bg-emerald-700 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {guardando ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Guardar Cotización
            </button>
          </div>
        </form>
      )}

      {/* Modal rápido para agregar insumo inexistente */}
      {mostrarNuevoInsumo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={crearInsumoRapido}
            className="bg-white rounded-2xl w-full max-w-md p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Nuevo Insumo Rápido
              </h3>
              <button
                type="button"
                onClick={() => setMostrarNuevoInsumo(false)}
                className="text-stone-400 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              required
              placeholder="Nombre del material"
              value={nuevoInsumo.nombre}
              onChange={(e) => setNuevoInsumo({ ...nuevoInsumo, nombre: e.target.value })}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={nuevoInsumo.categoria}
                onChange={(e) => setNuevoInsumo({ ...nuevoInsumo, categoria: e.target.value })}
                className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
              >
                {CATEGORIAS_INSUMOS.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>

              <select
                value={nuevoInsumo.unidad}
                onChange={(e) => setNuevoInsumo({ ...nuevoInsumo, unidad: e.target.value })}
                className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
              >
                <option value="Yardas">Yardas</option>
                <option value="Metros">Metros</option>
                <option value="Unidades">Unidades</option>
                <option value="Conos">Conos</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                type="number"
                step="0.01"
                min="0"
                placeholder="Costo unitario (C$)"
                value={nuevoInsumo.costo_unitario}
                onChange={(e) =>
                  setNuevoInsumo({ ...nuevoInsumo, costo_unitario: e.target.value })
                }
                className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
              <input
                placeholder="Proveedor (opcional)"
                value={nuevoInsumo.proveedor}
                onChange={(e) =>
                  setNuevoInsumo({ ...nuevoInsumo, proveedor: e.target.value })
                }
                className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setMostrarNuevoInsumo(false)}
                className="px-4 py-2 rounded-xl text-sm border border-stone-300 text-stone-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoInsumo}
                className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 disabled:opacity-60"
              >
                {guardandoInsumo && <Loader2 className="w-4 h-4 animate-spin" />}
                Guardar y seleccionar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
