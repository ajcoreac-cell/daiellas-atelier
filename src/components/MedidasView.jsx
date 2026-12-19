import React, { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { CATALOGO_MEDIDAS } from '../constants';
import { Save, Printer, Loader2 } from 'lucide-react';

export default function MedidasView({ clientes }) {
  const [idCliente, setIdCliente] = useState('');
  const [disenoPrenda, setDisenoPrenda] = useState('');
  const [genero, setGenero] = useState('Mujer');

  const [valores, setValores] = useState({});
  const [adicionales, setAdicionales] = useState({});
  const [opciones, setOpciones] = useState({});
  const [mangas, setMangas] = useState({});
  const [fechas, setFechas] = useState({ toma: '', tallaje: '', entrega: '' });

  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const lista = CATALOGO_MEDIDAS[genero] || [];
  const clienteObj = clientes.find((c) => c.id === idCliente);

  const limpiar = () => {
    setValores({});
    setAdicionales({});
    setOpciones({});
    setMangas({});
    setFechas({ toma: '', tallaje: '', entrega: '' });
  };

  useEffect(() => {
    const cargarFicha = async () => {
      if (!idCliente) {
        limpiar();
        setMensaje('');
        return;
      }
      setCargando(true);
      setMensaje('');
      const { data } = await supabase
        .from('medidas')
        .select('*')
        .eq('id_cliente', idCliente)
        .eq('genero', genero)
        .maybeSingle();

      limpiar();
      if (data) {
        const d = data.datos_medidas || {};
        setValores(d.valores || {});
        setAdicionales(d.adicionales || {});
        setOpciones(d.opciones || {});
        setMangas(d.mangasCompuestas || {});
        setFechas({
          toma: data.fecha_toma || '',
          tallaje: data.fecha_tallaje || '',
          entrega: data.fecha_entrega || '',
        });
        setMensaje('Ficha de medidas cargada.');
      } else {
        setMensaje('Sin medidas guardadas para este formato.');
      }
      setCargando(false);
    };

    cargarFicha();
  }, [idCliente, genero]);

  const calcularMitad = (val) => {
    const n = parseFloat(val) || 0;
    return n > 0 ? (n / 2).toFixed(2) : '0.00';
  };

  const calcularCuarta = (id, val) => {
    const n = parseFloat(val) || 0;
    if (n <= 0) return '0.00';
    return id === 'm_cuello' || id === 'v_cuello'
      ? (n / 6).toFixed(2)
      : (n / 4).toFixed(2);
  };

  const guardarFicha = async () => {
    if (!idCliente) {
      alert('Selecciona un cliente antes de guardar.');
      return;
    }

    setGuardando(true);
    setMensaje('');

    const payloadDatos = {
      valores,
      adicionales,
      opciones,
      mangasCompuestas: mangas,
    };

    const { data: existente } = await supabase
      .from('medidas')
      .select('id_medida')
      .eq('id_cliente', idCliente)
      .eq('genero', genero)
      .maybeSingle();

    const registro = {
      id_cliente: idCliente,
      nombre_cliente: clienteObj ? clienteObj.nombre : '',
      genero,
      fecha_toma: fechas.toma || null,
      fecha_tallaje: fechas.tallaje || null,
      fecha_entrega: fechas.entrega || null,
      datos_medidas: payloadDatos,
      fecha_actualizacion: new Date().toISOString(),
    };

    let error;
    if (existente) {
      ({ error } = await supabase
        .from('medidas')
        .update(registro)
        .eq('id_medida', existente.id_medida));
    } else {
      const id_medida = `MED-${Math.floor(1000 + Math.random() * 9000)}`;
      ({ error } = await supabase
        .from('medidas')
        .insert([{ id_medida, ...registro }]));
    }

    setGuardando(false);
    if (error) {
      alert('Error al guardar: ' + error.message);
    } else {
      setMensaje('Ficha de medidas guardada correctamente.');
    }
  };

  const imprimirFicha = () => {
    if (!idCliente) {
      alert('Selecciona un cliente antes de imprimir.');
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-6 print-compacto">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <h2 className="text-2xl font-serif font-bold">Ficha de Medidas</h2>
        <div className="flex gap-2">
          <button
            onClick={guardarFicha}
            disabled={guardando}
            className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-60"
          >
            {guardando ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Guardar Ficha
          </button>
          <button
            onClick={imprimirFicha}
            className="bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Controles */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 space-y-4 print:hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-4 gap-3 print:gap-1">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Cliente
            </label>
            <select
              value={idCliente}
              onChange={(e) => setIdCliente(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
            >
              <option value="">-- Selecciona un cliente --</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Diseño / Prenda a confeccionar
            </label>
            <input
              type="text"
              value={disenoPrenda}
              onChange={(e) => setDisenoPrenda(e.target.value)}
              placeholder="Ej: Vestido de fiesta, Camisa ejecutiva"
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setGenero('Mujer')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition ${
              genero === 'Mujer'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-stone-50 text-stone-700 border-stone-300'
            }`}
          >
            ♀ Medidas (Mujer)
          </button>
          <button
            type="button"
            onClick={() => setGenero('Varon')}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition ${
              genero === 'Varon'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-stone-50 text-stone-700 border-stone-300'
            }`}
          >
            ♂ Medidas (Varón)
          </button>
        </div>

        {cargando && (
          <p className="text-xs text-stone-500 flex items-center gap-1.5">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Buscando ficha...
          </p>
        )}
        {mensaje && !cargando && (
          <p className="text-xs text-emerald-700 font-medium">{mensaje}</p>
        )}
      </div>

      {/* Encabezado visible solo al imprimir */}
      <div className="hidden print:block border-b-2 border-black pb-2 mb-3 text-xs">
        <div className="flex justify-between">
          <span>
            <strong>Nombre:</strong> {clienteObj?.nombre || '___'}
          </span>
          <span>
            <strong>Teléfono:</strong> {clienteObj?.telefono || '___'}
          </span>
          <span>
            <strong>Código:</strong> {idCliente || '___'}
          </span>
        </div>
        <div className="flex justify-between mt-1">
          <span>
            <strong>Dirección:</strong> {clienteObj?.direccion || '___'}
          </span>
          <span>
            <strong>Diseño:</strong> {disenoPrenda || 'General'}
          </span>
        </div>
        <h3 className="text-center font-bold text-base underline mt-2">
          Medidas ({genero})
        </h3>
      </div>

      {/* Tabla de medidas */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto print:border-black print:rounded-none">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-700">
            <tr>
              <th className="p-2.5">Medidas</th>
              <th className="p-2.5 text-center w-44">Medidas Normales</th>
              <th className="p-2.5 text-center w-24">Mitades</th>
              <th className="p-2.5 text-center w-24">Cuartas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {lista.map((item) => {
              const isManga = item.tipo === 'manga_doble';
              const val = valores[item.id] ?? '';
              const mangaObj = mangas[item.id] || { largo: '', puno: '' };

              return (
                <tr key={item.id}>
                  <td className="p-2">
                    <span className="font-medium text-stone-800">
                      {item.nombre}
                    </span>
                    {item.tipo === 'adicional' && (
                      <input
                        type="text"
                        placeholder="Nombre de medida..."
                        value={adicionales[item.id] || ''}
                        onChange={(e) =>
                          setAdicionales({
                            ...adicionales,
                            [item.id]: e.target.value,
                          })
                        }
                        className="mt-1 w-full px-2 py-1 border border-stone-300 rounded-lg text-xs"
                      />
                    )}
                    {item.tipo === 'opcion_prenda' && (
                      <select
                        value={opciones[item.id] || 'Pantalon'}
                        onChange={(e) =>
                          setOpciones({
                            ...opciones,
                            [item.id]: e.target.value,
                          })
                        }
                        className="mt-1 ml-2 px-2 py-0.5 border border-stone-300 rounded-lg text-xs"
                      >
                        <option value="Pantalon">Pantalón</option>
                        <option value="Short">Short</option>
                      </select>
                    )}
                  </td>
                  <td className="p-2 text-center">
                    {isManga ? (
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          step="0.1"
                          placeholder="Largo"
                          value={mangaObj.largo}
                          onChange={(e) =>
                            setMangas({
                              ...mangas,
                              [item.id]: { ...mangaObj, largo: e.target.value },
                            })
                          }
                          className="w-16 px-1.5 py-1 border border-stone-300 rounded-lg text-center text-xs font-semibold"
                        />
                        <span>×</span>
                        <input
                          type="number"
                          step="0.1"
                          placeholder="Puño"
                          value={mangaObj.puno}
                          onChange={(e) =>
                            setMangas({
                              ...mangas,
                              [item.id]: { ...mangaObj, puno: e.target.value },
                            })
                          }
                          className="w-16 px-1.5 py-1 border border-stone-300 rounded-lg text-center text-xs font-semibold"
                        />
                      </div>
                    ) : (
                      <input
                        type="number"
                        step="0.1"
                        value={val}
                        onChange={(e) =>
                          setValores({ ...valores, [item.id]: e.target.value })
                        }
                        className="w-24 px-2 py-1 border border-stone-300 rounded-lg text-center font-semibold"
                      />
                    )}
                  </td>
                  <td className="p-2 text-center bg-sky-50 font-semibold text-sky-800">
                    {isManga
                      ? calcularMitad(mangaObj.puno)
                      : calcularMitad(val)}
                  </td>
                  <td className="p-2 text-center bg-sky-50 font-semibold text-sky-800">
                    {isManga
                      ? calcularCuarta(item.id, mangaObj.puno)
                      : calcularCuarta(item.id, val)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Fechas */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-3 gap-4 print:border-black print:rounded-none">
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Fecha de toma de medidas
          </label>
          <input
            type="date"
            value={fechas.toma}
            onChange={(e) => setFechas({ ...fechas, toma: e.target.value })}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Fecha de tallaje
          </label>
          <input
            type="date"
            value={fechas.tallaje}
            onChange={(e) => setFechas({ ...fechas, tallaje: e.target.value })}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 mb-1">
            Fecha de entrega
          </label>
          <input
            type="date"
            value={fechas.entrega}
            onChange={(e) => setFechas({ ...fechas, entrega: e.target.value })}
            className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
        </div>
      </div>
    </div>
  );
}
