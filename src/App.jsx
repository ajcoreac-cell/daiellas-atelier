import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { PROCESOS_COSTURA } from './constants';
import TiendaPublica from './components/TiendaPublica';
import MedidasView from './components/MedidasView';
import CotizarView from './components/CotizarView';
import HistorialReportesView from './components/HistorialReportesView';
import {
  LayoutDashboard,
  Users,
  Scissors,
  FileText,
  ShoppingBag,
  Calendar,
  Ruler,
  PlusCircle,
  LogOut,
  Plus,
  Trash2,
  Loader2,
  Menu,
  X,
  Search,
  Pencil,
  Eye,
  Bell,
  Tag,
  TrendingUp,
  ArrowLeft,
} from 'lucide-react';

// =========================================================================
// 1. PANTALLA DE LOGIN (Supabase Auth)
// =========================================================================
function LoginScreen({ onVolverTienda }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
        <button
          onClick={onVolverTienda}
          className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a la tienda
        </button>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-stone-900 tracking-[0.18em]">
            DAIELLAS
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B56] mt-1">
            Panel Privado
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@daiellas.com"
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-800"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-900 hover:bg-stone-800 text-white font-medium py-2.5 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Iniciar sesión
          </button>
        </form>
      </div>
    </div>
  );
}

// =========================================================================
// 2. APLICACIÓN PRINCIPAL (Vitrina Pública + Panel Privado)
// =========================================================================
export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mostrarLogin, setMostrarLogin] = useState(false);
  const [verTiendaAdmin, setVerTiendaAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Datos públicos (visibles en la tienda)
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  // Datos privados (solo con sesión)
  const [clientes, setClientes] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [citas, setCitas] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) setMostrarLogin(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Cargar datos públicos siempre
  const cargarPublico = async () => {
    const [pRes, catRes] = await Promise.all([
      supabase.from('productos_venta').select('*').order('nombre', { ascending: true }),
      supabase.from('categorias_tienda').select('*').order('nombre', { ascending: true }),
    ]);
    if (pRes.data) setProductos(pRes.data);
    if (catRes.data) setCategorias(catRes.data);
  };

  // Cargar todo en orden alfabético cuando hay sesión
  const cargarDatos = async () => {
    setLoadingData(true);
    await cargarPublico();
    if (session) {
      const [cRes, iRes, cotRes, citRes, vRes] = await Promise.all([
        supabase.from('clientes').select('*').order('nombre', { ascending: true }),
        supabase.from('insumos').select('*').order('nombre', { ascending: true }),
        supabase.from('cotizaciones').select('*').order('cliente', { ascending: true }),
        supabase.from('citas').select('*').order('nombre_cliente', { ascending: true }),
        supabase.from('ventas').select('*').order('fecha', { ascending: false }),
      ]);
      if (cRes.data) setClientes(cRes.data);
      if (iRes.data) setInsumos(iRes.data);
      if (cotRes.data) setCotizaciones(cotRes.data);
      if (citRes.data) setCitas(citRes.data);
      if (vRes.data) setVentas(vRes.data);
    }
    setLoadingData(false);
  };

  useEffect(() => {
    cargarDatos();
  }, [session]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
        <Loader2 className="w-6 h-6 animate-spin text-stone-700" />
      </div>
    );
  }

  // Si no hay sesión: mostrar la vitrina pública o la pantalla de login
  if (!session) {
    if (mostrarLogin) {
      return <LoginScreen onVolverTienda={() => setMostrarLogin(false)} />;
    }
    return (
      <TiendaPublica
        productos={productos}
        categorias={categorias}
        onAbrirAdmin={() => setMostrarLogin(true)}
      />
    );
  }

  // Si el admin quiere previsualizar cómo ven la tienda los clientes
  if (verTiendaAdmin) {
    return (
      <div>
        <button
          onClick={() => setVerTiendaAdmin(false)}
          className="fixed bottom-5 right-5 z-50 bg-stone-900 text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-xl flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver al Panel
        </button>
        <TiendaPublica
          productos={productos}
          categorias={categorias}
          onAbrirAdmin={() => setVerTiendaAdmin(false)}
        />
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'ventas', label: 'Ventas', icon: TrendingUp },
    { id: 'inventario', label: 'Inventario & Tienda', icon: ShoppingBag },
    { id: 'cotizar', label: 'Nueva Cotización', icon: PlusCircle },
    { id: 'cotizaciones', label: 'Historial y Reportes', icon: FileText },
    { id: 'medidas', label: 'Medidas', icon: Ruler },
    { id: 'citas', label: 'Calendario / Citas', icon: Calendar },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'insumos', label: 'Insumos', icon: Scissors },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col md:flex-row">
      {/* Header móvil */}
      <header className="md:hidden flex items-center justify-between bg-stone-900 text-white px-4 py-3 sticky top-0 z-30 print:hidden">
        <span className="font-serif text-xl font-bold tracking-[0.15em]">DAIELLAS</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Abrir menú">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Fondo oscuro en móvil */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden print:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar flotante en móvil, fijo en PC */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden'
        } md:static md:flex md:flex-col flex-col w-64 max-w-[82vw] bg-stone-900 text-stone-100 md:min-h-screen p-4 shrink-0 shadow-2xl md:shadow-none print:hidden`}
      >
        <div className="flex items-center justify-between mb-6 px-2 pt-2">
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-[0.15em] text-white">
              DAIELLAS
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C8AE8B]">
              Panel de Control
            </p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-stone-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          onClick={() => {
            setVerTiendaAdmin(true);
            setMobileMenuOpen(false);
          }}
          className="mb-4 w-full py-2 px-3 rounded-xl text-xs font-semibold bg-[#9A7B56] hover:bg-[#8A6D4A] text-white flex items-center justify-center gap-1.5 transition"
        >
          <Eye className="w-3.5 h-3.5" /> Ver Tienda Pública
        </button>

        <nav className="space-y-1 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-white text-stone-900'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-400 hover:bg-stone-800 hover:text-white transition"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        {loadingData && (
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-4 print:hidden">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sincronizando con Supabase...
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            clientes={clientes}
            insumos={insumos}
            cotizaciones={cotizaciones}
            productos={productos}
            citas={citas}
            ventas={ventas}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'ventas' && (
          <VentasView ventas={ventas} productos={productos} recargar={cargarDatos} />
        )}
        {activeTab === 'cotizar' && (
          <CotizarView clientes={clientes} insumos={insumos} recargar={cargarDatos} />
        )}
        {activeTab === 'cotizaciones' && (
          <HistorialReportesView
            cotizaciones={cotizaciones}
            clientes={clientes}
            recargar={cargarDatos}
          />
        )}
        {activeTab === 'medidas' && <MedidasView clientes={clientes} />}
        {activeTab === 'citas' && (
          <CitasView citas={citas} clientes={clientes} recargar={cargarDatos} />
        )}
        {activeTab === 'inventario' && (
          <InventarioView
            productos={productos}
            categorias={categorias}
            insumos={insumos}
            recargar={cargarDatos}
          />
        )}
        {activeTab === 'clientes' && (
          <ClientesView clientes={clientes} recargar={cargarDatos} />
        )}
        {activeTab === 'insumos' && (
          <InsumosView insumos={insumos} recargar={cargarDatos} />
        )}
      </main>
    </div>
  );
}

// =========================================================================
// 3. VISTAS
// =========================================================================
function DashboardView({
  clientes,
  insumos,
  cotizaciones,
  productos,
  citas,
  ventas,
  onNavigate,
}) {
  const hoyStr = new Date().toISOString().slice(0, 10);
  const mesStr = hoyStr.slice(0, 7);

  const ventasMes = ventas
    .filter((v) => String(v.fecha || '').slice(0, 7) === mesStr)
    .reduce((a, v) => a + (Number(v.total_venta) || 0), 0);
  const gananciaMes = ventas
    .filter((v) => String(v.fecha || '').slice(0, 7) === mesStr)
    .reduce((a, v) => a + (Number(v.ganancia_neta) || 0), 0);

  const cards = [
    { label: 'Ventas del mes', value: `C$ ${ventasMes.toFixed(0)}`, tab: 'ventas' },
    { label: 'Ganancia del mes', value: `C$ ${gananciaMes.toFixed(0)}`, tab: 'ventas' },
    { label: 'Productos en stock', value: productos.filter((p) => p.stock > 0).length, tab: 'inventario' },
    { label: 'Cotizaciones', value: cotizaciones.length, tab: 'cotizaciones' },
    { label: 'Clientes', value: clientes.length, tab: 'clientes' },
  ];

  const recordatorios = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return cotizaciones
      .filter((c) => {
        const est = (c.estado || '').toLowerCase();
        if (est === 'cobrado' || est === 'cancelada' || !c.fecha_entrega) return false;
        const entrega = new Date(`${c.fecha_entrega}T00:00:00`);
        const dias = Math.ceil((entrega - hoy) / (1000 * 60 * 60 * 24));
        return dias <= 5;
      })
      .map((c) => {
        const entrega = new Date(`${c.fecha_entrega}T00:00:00`);
        const dias = Math.ceil((entrega - hoy) / (1000 * 60 * 60 * 24));
        return { ...c, dias };
      })
      .sort((a, b) => a.dias - b.dias);
  }, [cotizaciones]);

  return (
    <div>
      <h2 className="text-2xl font-serif font-bold mb-6">Resumen de Daiellas</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={() => onNavigate(c.tab)}
            className="bg-white border border-stone-200 rounded-2xl p-5 text-left hover:border-[#9A7B56] transition shadow-sm"
          >
            <p className="text-xs text-stone-500">{c.label}</p>
            <p className="text-2xl font-bold mt-2 text-stone-900">{c.value}</p>
          </button>
        ))}
      </div>

      {recordatorios.length > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-amber-900 text-sm flex items-center gap-1.5">
              <Bell className="w-4 h-4" />
              Recordatorios de Entrega ({recordatorios.length})
            </h3>
            <button
              onClick={() => onNavigate('cotizaciones')}
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Ver historial
            </button>
          </div>
          {recordatorios.map((r) => (
            <div
              key={r.id_cotizacion}
              className="bg-white rounded-xl border border-amber-100 p-3 flex flex-wrap items-center justify-between gap-2 text-sm"
            >
              <div>
                <span className="font-semibold text-stone-900">{r.cliente}</span>
                <span className="text-stone-500 text-xs ml-2">
                  {r.etapa_produccion || 'Gestión y compras'}
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  r.dias <= 0
                    ? 'bg-red-100 text-red-700'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {r.dias < 0
                  ? `Vencida (${r.fecha_entrega})`
                  : r.dias === 0
                  ? '¡Entrega HOY!'
                  : `En ${r.dias} día${r.dias === 1 ? '' : 's'} (${r.fecha_entrega})`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// VENTAS: Registro y descuento automático de stock
// =========================================================================
function VentasView({ ventas, productos, recargar }) {
  const [idProd, setIdProd] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [cliente, setCliente] = useState('');
  const [guardando, setGuardando] = useState(false);

  const prodSel = productos.find((p) => p.id === idProd);

  const registrarVenta = async (e) => {
    e.preventDefault();
    if (!prodSel) return;
    const cant = Math.max(1, parseInt(cantidad, 10) || 1);
    if (cant > Number(prodSel.stock)) {
      alert(`Solo hay ${prodSel.stock} unidad(es) en stock.`);
      return;
    }

    const precioUnit = Number(prodSel.precio_venta) || 0;
    const costoUnit = Number(prodSel.costo_total) || 0;
    const total = precioUnit * cant;
    const ganancia = (precioUnit - costoUnit) * cant;

    setGuardando(true);
    const { error: errV } = await supabase.from('ventas').insert([
      {
        id_producto: prodSel.id,
        nombre_producto: prodSel.nombre,
        categoria: prodSel.categoria || null,
        cantidad: cant,
        precio_unitario: precioUnit,
        costo_unitario: costoUnit,
        total_venta: total,
        ganancia_neta: ganancia,
        cliente: cliente.trim() || null,
      },
    ]);

    if (errV) {
      setGuardando(false);
      alert('Error al registrar venta: ' + errV.message);
      return;
    }

    await supabase
      .from('productos_venta')
      .update({ stock: Math.max(0, Number(prodSel.stock) - cant) })
      .eq('id', prodSel.id);

    setIdProd('');
    setCantidad(1);
    setCliente('');
    setGuardando(false);
    recargar();
  };

  const eliminarVenta = async (id) => {
    if (!window.confirm('¿Eliminar este registro de venta? (No devuelve el stock automáticamente)')) return;
    await supabase.from('ventas').delete().eq('id', id);
    recargar();
  };

  const totalGeneral = ventas.reduce((a, v) => a + (Number(v.total_venta) || 0), 0);
  const gananciaGeneral = ventas.reduce((a, v) => a + (Number(v.ganancia_neta) || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold">Ventas de Tienda</h2>
        <p className="text-xs text-stone-500">
          Al registrar una venta se descuenta automáticamente del stock de la vitrina
        </p>
      </div>

      <form
        onSubmit={registrarVenta}
        className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <select
          required
          value={idProd}
          onChange={(e) => setIdProd(e.target.value)}
          className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-xl text-sm"
        >
          <option value="">Seleccionar producto en stock...</option>
          {productos
            .filter((p) => Number(p.stock) > 0)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} ({p.stock} disp.) — C$ {Number(p.precio_venta).toFixed(2)}
              </option>
            ))}
        </select>
        <input
          type="number"
          min="1"
          max={prodSel ? prodSel.stock : 999}
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder="Cant."
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <input
          placeholder="Cliente (opcional)"
          value={cliente}
          onChange={(e) => setCliente(e.target.value)}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <button
          disabled={guardando}
          className="bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl px-4 py-2 text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          {guardando && <Loader2 className="w-4 h-4 animate-spin" />}
          Registrar Venta
        </button>
      </form>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <p className="text-xs text-stone-500">Total vendido</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            C$ {totalGeneral.toFixed(2)}
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs text-emerald-800">Ganancia neta acumulada</p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">
            C$ {gananciaGeneral.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">Fecha</th>
              <th className="p-3">Producto</th>
              <th className="p-3">Cliente</th>
              <th className="p-3 text-center">Cant.</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-right">Ganancia</th>
              <th className="p-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {ventas.map((v) => (
              <tr key={v.id}>
                <td className="p-3 text-xs text-stone-500">
                  {new Date(v.fecha).toLocaleDateString('es-NI')}
                </td>
                <td className="p-3 font-medium">
                  {v.nombre_producto}
                  {v.categoria && (
                    <span className="block text-[11px] text-stone-400">{v.categoria}</span>
                  )}
                </td>
                <td className="p-3 text-xs">{v.cliente || '—'}</td>
                <td className="p-3 text-center">{v.cantidad}</td>
                <td className="p-3 text-right font-semibold">
                  C$ {Number(v.total_venta || 0).toFixed(2)}
                </td>
                <td className="p-3 text-right font-semibold text-emerald-700">
                  C$ {Number(v.ganancia_neta || 0).toFixed(2)}
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => eliminarVenta(v.id)}
                    className="text-stone-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-stone-500 text-sm">
                  Aún no hay ventas registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ClientesView({ clientes, recargar }) {
  const [form, setForm] = useState({ nombre: '', telefono: '', municipio: '', direccion: '' });

  const guardar = async (e) => {
    e.preventDefault();
    const id = `CLI-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('clientes').insert([{ id, ...form }]);
    if (!error) {
      setForm({ nombre: '', telefono: '', municipio: '', direccion: '' });
      recargar();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Clientes</h2>
      <form onSubmit={guardar} className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input required placeholder="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Teléfono" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Municipio" value={form.municipio} onChange={(e) => setForm({ ...form, municipio: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Dirección" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <button className="bg-stone-900 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Teléfono</th>
              <th className="p-3">Municipio</th>
              <th className="p-3">Dirección</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {clientes.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono text-xs text-stone-500">{c.id}</td>
                <td className="p-3 font-medium">{c.nombre}</td>
                <td className="p-3">{c.telefono}</td>
                <td className="p-3">{c.municipio}</td>
                <td className="p-3">{c.direccion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// =========================================================================
// INSUMOS: 4 Categorías Exactas + Buscador + Proveedor + Tarjetas
// =========================================================================
const CATEGORIAS_INSUMOS = [
  'Telas y fibras',
  'Hilos y cintas',
  'Avíos funcionales',
  'Abalorios',
];

const BADGE_CATEGORIA = {
  'Telas y fibras': 'bg-sky-50 text-sky-700 border-sky-200',
  'Hilos y cintas': 'bg-violet-50 text-violet-700 border-violet-200',
  'Avíos funcionales': 'bg-stone-100 text-stone-700 border-stone-300',
  Abalorios: 'bg-amber-50 text-amber-700 border-amber-200',
};

function InsumosView({ insumos, recargar }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [filtroProveedor, setFiltroProveedor] = useState('Todos');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    nombre: '',
    categoria: '',
    unidad: '',
    costo_unitario: '',
    proveedor: '',
  });

  const proveedores = useMemo(() => {
    const set = new Set();
    insumos.forEach((i) => {
      if (i.proveedor && i.proveedor.trim()) set.add(i.proveedor.trim());
    });
    return ['Todos', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [insumos]);

  const insumosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return insumos
      .filter((i) => {
        const cat = i.categoria || 'Telas y fibras';
        const coincideCat = filtroCategoria === 'Todas' || cat === filtroCategoria;
        const coincideProv =
          filtroProveedor === 'Todos' ||
          (i.proveedor || '').trim().toLowerCase() === filtroProveedor.toLowerCase();
        const coincideBusq =
          !q ||
          (i.nombre || '').toLowerCase().includes(q) ||
          (i.proveedor || '').toLowerCase().includes(q);
        return coincideCat && coincideProv && coincideBusq;
      })
      .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
  }, [insumos, busqueda, filtroCategoria, filtroProveedor]);

  const abrirNuevo = () => {
    setEditId(null);
    setForm({ nombre: '', categoria: '', unidad: '', costo_unitario: '', proveedor: '' });
    setMostrarForm(true);
  };

  const abrirEdicion = (ins) => {
    setEditId(ins.id);
    setForm({
      nombre: ins.nombre || '',
      categoria: ins.categoria || 'Telas y fibras',
      unidad: ins.unidad || 'Yardas',
      costo_unitario: ins.costo_unitario ?? '',
      proveedor: ins.proveedor || '',
    });
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const guardar = async (e) => {
    e.preventDefault();
    const datos = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      unidad: form.unidad,
      costo_unitario: Number(form.costo_unitario) || 0,
      proveedor: form.proveedor.trim() || null,
    };

    if (editId) {
      const { error } = await supabase.from('insumos').update(datos).eq('id', editId);
      if (!error) {
        setEditId(null);
        setMostrarForm(false);
        recargar();
      }
    } else {
      const id = `INS-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error } = await supabase.from('insumos').insert([{ id, ...datos }]);
      if (!error) {
        setForm({ nombre: '', categoria: '', unidad: '', costo_unitario: '', proveedor: '' });
        setMostrarForm(false);
        recargar();
      }
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este insumo?')) return;
    await supabase.from('insumos').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Insumos</h2>
          <p className="text-xs text-stone-500">
            {insumosFiltrados.length} de {insumos.length} materiales (orden A–Z)
          </p>
        </div>
        <button
          onClick={() => (mostrarForm ? setMostrarForm(false) : abrirNuevo())}
          className="bg-stone-900 hover:bg-stone-800 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-1.5"
        >
          {mostrarForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {mostrarForm ? 'Cerrar' : 'Nuevo insumo'}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={guardar}
          className="bg-white p-5 rounded-2xl border-2 border-stone-200 grid grid-cols-1 md:grid-cols-6 gap-3 shadow-sm"
        >
          <input
            required
            placeholder="Nombre del material"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-2"
          />
          <select
            required
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">Categoría...</option>
            {CATEGORIAS_INSUMOS.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <select
            required
            value={form.unidad}
            onChange={(e) => setForm({ ...form, unidad: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">Unidad...</option>
            <option value="Yardas">Yardas</option>
            <option value="Metros">Metros</option>
            <option value="Unidades">Unidades</option>
            <option value="Conos">Conos</option>
          </select>
          <input
            required
            type="number"
            step="0.01"
            placeholder="Costo (C$)"
            value={form.costo_unitario}
            onChange={(e) => setForm({ ...form, costo_unitario: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
          <input
            placeholder="Proveedor"
            value={form.proveedor}
            onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-4"
          />
          <button className="bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl px-4 py-2 text-sm font-medium md:col-span-2">
            {editId ? 'Actualizar insumo' : 'Guardar insumo'}
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {['Todas', ...CATEGORIAS_INSUMOS].map((cat) => (
          <button
            key={cat}
            onClick={() => setFiltroCategoria(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              filtroCategoria === cat
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white p-3.5 rounded-2xl border border-stone-200 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar material o proveedor..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-800"
          />
        </div>
        <select
          value={filtroProveedor}
          onChange={(e) => setFiltroProveedor(e.target.value)}
          className="px-3 py-2 border border-stone-200 rounded-xl text-sm bg-stone-50 font-medium md:w-56"
        >
          {proveedores.map((p) => (
            <option key={p} value={p}>
              {p === 'Todos' ? 'Todos los proveedores' : p}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {insumosFiltrados.map((i) => {
          const cat = i.categoria || 'Telas y fibras';
          const badge = BADGE_CATEGORIA[cat] || BADGE_CATEGORIA['Telas y fibras'];
          return (
            <div
              key={i.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 hover:border-stone-400 transition shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border mb-1.5 ${badge}`}>
                    {cat}
                  </span>
                  <h3 className="font-semibold text-stone-900 truncate">{i.nombre}</h3>
                  <p className="text-xs text-stone-500 mt-0.5 truncate">
                    {i.proveedor || 'Sin proveedor'}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                  {i.unidad}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                <span className="text-lg font-bold text-stone-900">
                  C$ {Number(i.costo_unitario || 0).toFixed(2)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => abrirEdicion(i)}
                    title="Editar"
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => eliminar(i.id)}
                    title="Eliminar"
                    className="p-1.5 rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// =========================================================================
// INVENTARIO & TIENDA: Categorías dinámicas + Subir foto + Visibilidad + Receta
// =========================================================================
function InventarioView({ productos, categorias, insumos, recargar }) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [verProducto, setVerProducto] = useState(null);
  const [nuevaCat, setNuevaCat] = useState('');
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const [form, setForm] = useState({
    nombre: '',
    categoria: '',
    talla: '',
    color: '',
    stock: '',
    precio_venta: '',
    imagen_url: '',
    descripcion: '',
    visible_tienda: true,
  });

  const [idInsumo, setIdInsumo] = useState('');
  const [cantInsumo, setCantInsumo] = useState('');
  const [recetaInsumos, setRecetaInsumos] = useState([]);
  const [horasMO, setHorasMO] = useState({});

  const insumoSel = insumos.find((i) => i.id === idInsumo);

  const subirFotoProducto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoFoto(true);
    const ext = file.name.split('.').pop();
    const nombreArchivo = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from('productos')
      .upload(nombreArchivo, file, { upsert: true });

    if (error) {
      setSubiendoFoto(false);
      alert('Error al subir la foto: ' + error.message);
      return;
    }

    const { data } = supabase.storage
      .from('productos')
      .getPublicUrl(nombreArchivo);

    setForm((prev) => ({ ...prev, imagen_url: data.publicUrl }));
    setSubiendoFoto(false);
  };

  const agregarCategoria = async (e) => {
    e.preventDefault();
    const nombre = nuevaCat.trim();
    if (!nombre) return;
    const { error } = await supabase.from('categorias_tienda').insert([{ nombre }]);
    if (error) {
      alert('No se pudo agregar: ' + error.message);
    } else {
      setNuevaCat('');
      recargar();
    }
  };

  const eliminarCategoria = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
    await supabase.from('categorias_tienda').delete().eq('id', id);
    recargar();
  };

  const agregarInsumoReceta = () => {
    if (!insumoSel) return;
    const cant = parseFloat(cantInsumo);
    if (isNaN(cant) || cant <= 0) return;
    const costoUnit = Number(insumoSel.costo_unitario) || 0;
    setRecetaInsumos([
      ...recetaInsumos,
      {
        id: insumoSel.id,
        nombre: insumoSel.nombre,
        unidad: insumoSel.unidad,
        cantidad: cant,
        costo_unitario: costoUnit,
        subtotal: cant * costoUnit,
      },
    ]);
    setIdInsumo('');
    setCantInsumo('');
  };

  const quitarInsumoReceta = (idx) => {
    setRecetaInsumos(recetaInsumos.filter((_, i) => i !== idx));
  };

  const costoMateriales = recetaInsumos.reduce((acc, it) => acc + it.subtotal, 0);
  const recetaMO = PROCESOS_COSTURA.map((p) => {
    const h = parseFloat(horasMO[p.id]) || 0;
    return {
      id: p.id,
      proceso: p.nombre,
      tarifa_hora: p.tarifa,
      horas: h,
      subtotal: h * p.tarifa,
    };
  }).filter((m) => m.horas > 0);
  const costoManoObra = recetaMO.reduce((acc, m) => acc + m.subtotal, 0);
  const costoElaboracion = costoMateriales + costoManoObra;
  const precioVentaNum = parseFloat(form.precio_venta) || 0;
  const gananciaEst = precioVentaNum - costoElaboracion;

  const guardar = async (e) => {
    e.preventDefault();
    const id = `PRD-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('productos_venta').insert([
      {
        id,
        nombre: form.nombre.trim(),
        categoria: form.categoria.trim() || null,
        talla: form.talla.trim() || null,
        color: form.color.trim() || null,
        stock: Number(form.stock) || 0,
        costo_materiales: costoMateriales,
        costo_mano_obra: costoManoObra,
        precio_venta: precioVentaNum,
        imagen_url: form.imagen_url.trim() || null,
        descripcion: form.descripcion.trim() || null,
        visible_tienda: form.visible_tienda,
        insumos_receta: recetaInsumos,
        mano_obra_receta: recetaMO,
      },
    ]);
    if (!error) {
      setForm({
        nombre: '',
        categoria: '',
        talla: '',
        color: '',
        stock: '',
        precio_venta: '',
        imagen_url: '',
        descripcion: '',
        visible_tienda: true,
      });
      setRecetaInsumos([]);
      setHorasMO({});
      setMostrarForm(false);
      recargar();
    } else {
      alert('Error al guardar: ' + error.message);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este producto del inventario?')) return;
    await supabase.from('productos_venta').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Inventario &amp; Tienda</h2>
          <p className="text-xs text-stone-500">
            Administra tus categorías dinámicas y los productos visibles para clientes
          </p>
        </div>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="bg-stone-900 hover:bg-stone-800 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-1.5"
        >
          {mostrarForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {mostrarForm ? 'Cerrar' : 'Nuevo producto'}
        </button>
      </div>

      {/* Gestor de Categorías Dinámicas */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
          <Tag className="w-3.5 h-3.5" /> Categorías de la Tienda (Ropa, Accesorios, etc.)
        </div>
        <form onSubmit={agregarCategoria} className="flex gap-2">
          <input
            placeholder="Nueva categoría (ej. Bolsos, Aretes, Vestidos)..."
            value={nuevaCat}
            onChange={(e) => setNuevaCat(e.target.value)}
            className="flex-1 px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
          <button className="bg-stone-800 hover:bg-stone-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Agregar
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categorias.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-800 border border-stone-200"
            >
              {c.nombre}
              <button
                onClick={() => eliminarCategoria(c.id, c.nombre)}
                className="text-stone-400 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {mostrarForm && (
        <form
          onSubmit={guardar}
          className="bg-white p-5 rounded-2xl border-2 border-stone-200 space-y-5 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              required
              placeholder="Nombre del producto"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-2"
            />
            <select
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            >
              <option value="">Categoría...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.nombre}>{c.nombre}</option>
              ))}
            </select>
            <input
              placeholder="Talla (opcional)"
              value={form.talla}
              onChange={(e) => setForm({ ...form, talla: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              placeholder="Color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="Precio de venta (C$)"
              value={form.precio_venta}
              onChange={(e) => setForm({ ...form, precio_venta: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />

            {/* Subir foto directo a Supabase Storage */}
            <div className="md:col-span-3 flex flex-wrap items-center gap-3">
              <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition">
                {subiendoFoto ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {subiendoFoto ? 'Subiendo...' : form.imagen_url ? 'Cambiar foto' : 'Subir foto'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={subirFotoProducto}
                  className="hidden"
                />
              </label>

              {form.imagen_url && (
                <div className="flex items-center gap-2">
                  <img
                    src={form.imagen_url}
                    alt="Vista previa"
                    className="w-10 h-10 object-cover rounded-lg border border-stone-200"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, imagen_url: '' }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>

            <input
              placeholder="Descripción corta para la tienda (opcional)"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-4"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.visible_tienda}
                onChange={(e) => setForm({ ...form, visible_tienda: e.target.checked })}
              />
              Visible en tienda
            </label>
          </div>

          <div className="space-y-2.5 border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold uppercase text-stone-500">
              Insumos utilizados (opcional)
            </h3>
            <div className="flex flex-col md:flex-row gap-2">
              <select
                value={idInsumo}
                onChange={(e) => setIdInsumo(e.target.value)}
                className="flex-1 px-3 py-2 border border-stone-300 rounded-xl text-sm"
              >
                <option value="">Seleccionar insumo...</option>
                {insumos.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.nombre} - C$ {Number(i.costo_unitario).toFixed(2)} / {i.unidad}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder={insumoSel ? `Cantidad (${insumoSel.unidad})` : 'Cantidad'}
                value={cantInsumo}
                onChange={(e) => setCantInsumo(e.target.value)}
                className="md:w-44 px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={agregarInsumoReceta}
                className="bg-stone-700 hover:bg-stone-600 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Añadir
              </button>
            </div>

            {recetaInsumos.length > 0 && (
              <div className="border border-stone-200 rounded-xl overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-50 border-b border-stone-200">
                    <tr>
                      <th className="p-2">Insumo</th>
                      <th className="p-2">Cantidad</th>
                      <th className="p-2 text-right">Subtotal</th>
                      <th className="p-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {recetaInsumos.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-medium">{it.nombre}</td>
                        <td className="p-2">
                          {it.cantidad} {it.unidad}
                        </td>
                        <td className="p-2 text-right">C$ {it.subtotal.toFixed(2)}</td>
                        <td className="p-2 text-right">
                          <button
                            type="button"
                            onClick={() => quitarInsumoReceta(idx)}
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

          <div className="space-y-2.5 border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold uppercase text-stone-500">
              Mano de obra (horas por etapa, opcional)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
              {PROCESOS_COSTURA.map((p) => (
                <div key={p.id} className="border border-stone-200 rounded-xl p-2.5 bg-stone-50">
                  <p className="text-xs font-semibold text-stone-800 truncate">{p.nombre}</p>
                  <p className="text-[11px] text-stone-500 mb-1">C$ {p.tarifa.toFixed(2)}/hr</p>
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

          <div className="bg-stone-50 border-l-4 border-stone-900 p-4 rounded-xl grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div>
              <p className="text-xs text-stone-500">Materiales</p>
              <p className="font-bold">C$ {costoMateriales.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Mano de obra</p>
              <p className="font-bold">C$ {costoManoObra.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Costo elaboración</p>
              <p className="font-bold text-stone-900">C$ {costoElaboracion.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Ganancia estimada</p>
              <p className={`font-bold ${gananciaEst >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                C$ {gananciaEst.toFixed(2)}
              </p>
            </div>
          </div>

          <button className="w-full bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl px-4 py-2.5 text-sm font-semibold">
            Guardar producto
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {productos.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-stone-900">{p.nombre}</h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    Number(p.stock) > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  Stock: {p.stock}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {[p.categoria, p.talla && `Talla ${p.talla}`, p.color].filter(Boolean).join(' · ')}
              </p>
              <div className="mt-3 pt-2 border-t border-stone-100 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Costo elaboración:</span>
                  <span className="font-medium">
                    C$ {Number(p.costo_total || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Precio de venta:</span>
                  <span className="font-bold text-stone-900">
                    C$ {Number(p.precio_venta || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Ganancia:</span>
                  <span className="font-semibold text-emerald-700">
                    C$ {Number(p.ganancia_estimada || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <button
                onClick={() => setVerProducto(p)}
                className="text-xs font-semibold text-stone-800 hover:underline flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Ver receta
              </button>
              <button
                onClick={() => eliminar(p.id)}
                className="text-stone-400 hover:text-red-600 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {verProducto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-stone-200 pb-3">
              <div>
                <h3 className="text-xl font-serif font-bold">{verProducto.nombre}</h3>
                <p className="text-xs text-stone-500">
                  {[verProducto.categoria, verProducto.talla && `Talla ${verProducto.talla}`, verProducto.color]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <button onClick={() => setVerProducto(null)} className="text-stone-400 hover:text-stone-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-stone-500 mb-2">Insumos necesarios</h4>
              {Array.isArray(verProducto.insumos_receta) && verProducto.insumos_receta.length > 0 ? (
                <table className="w-full text-xs text-left border border-stone-200">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="p-2">Insumo</th>
                      <th className="p-2">Cantidad</th>
                      <th className="p-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {verProducto.insumos_receta.map((it, i) => (
                      <tr key={i}>
                        <td className="p-2 font-medium">{it.nombre}</td>
                        <td className="p-2">
                          {it.cantidad} {it.unidad}
                        </td>
                        <td className="p-2 text-right">C$ {Number(it.subtotal || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-stone-500">Sin insumos detallados.</p>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase text-stone-500 mb-2">Mano de obra</h4>
              {Array.isArray(verProducto.mano_obra_receta) && verProducto.mano_obra_receta.length > 0 ? (
                <table className="w-full text-xs text-left border border-stone-200">
                  <thead className="bg-stone-50">
                    <tr>
                      <th className="p-2">Etapa</th>
                      <th className="p-2 text-center">Horas</th>
                      <th className="p-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {verProducto.mano_obra_receta.map((m, i) => (
                      <tr key={i}>
                        <td className="p-2 font-medium">{m.proceso}</td>
                        <td className="p-2 text-center">{m.horas}</td>
                        <td className="p-2 text-right">C$ {Number(m.subtotal || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-xs text-stone-500">Sin horas detalladas.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CitasView({ citas, clientes, recargar }) {
  const [form, setForm] = useState({
    id_cliente: '',
    nombre_cliente: '',
    tipo_cita: 'Toma de medidas',
    fecha_inicio: '',
    notas: '',
  });

  const handleClienteChange = (id) => {
    const cli = clientes.find((c) => c.id === id);
    setForm({ ...form, id_cliente: id, nombre_cliente: cli ? cli.nombre : '' });
  };

  const guardar = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('citas').insert([
      {
        id_cliente: form.id_cliente || null,
        nombre_cliente: form.nombre_cliente,
        tipo_cita: form.tipo_cita,
        fecha_inicio: new Date(form.fecha_inicio).toISOString(),
        notas: form.notas,
      },
    ]);
    if (!error) {
      setForm({ id_cliente: '', nombre_cliente: '', tipo_cita: 'Toma de medidas', fecha_inicio: '', notas: '' });
      recargar();
    }
  };

  const eliminar = async (id) => {
    await supabase.from('citas').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Calendario de Citas a Medida</h2>
      <form onSubmit={guardar} className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <select value={form.id_cliente} onChange={(e) => handleClienteChange(e.target.value)} className="px-3 py-2 border border-stone-300 rounded-xl text-sm">
          <option value="">Seleccionar cliente...</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <input required placeholder="Nombre del cliente" value={form.nombre_cliente} onChange={(e) => setForm({ ...form, nombre_cliente: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <select value={form.tipo_cita} onChange={(e) => setForm({ ...form, tipo_cita: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm">
          <option value="Toma de medidas">Toma de medidas</option>
          <option value="Tallaje/Prueba">Tallaje / Prueba</option>
          <option value="Entrega">Entrega</option>
          <option value="Asesoría">Asesoría</option>
        </select>
        <input required type="datetime-local" value={form.fecha_inicio} onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Notas (ej. vestido de novia, traer tacones)" value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} className="md:col-span-3 px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <button className="bg-stone-900 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Agendar cita
        </button>
      </form>

      <div className="space-y-3">
        {citas.map((c) => (
          <div key={c.id} className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-stone-900">
                {c.nombre_cliente} · <span className="text-stone-500 font-normal">{c.tipo_cita}</span>
              </p>
              <p className="text-sm text-stone-600">
                {new Date(c.fecha_inicio).toLocaleString('es-NI', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
              {c.notas && <p className="text-xs text-stone-500 mt-1">{c.notas}</p>}
            </div>
            <button onClick={() => eliminar(c.id)} className="text-stone-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {citas.length === 0 && (
          <p className="text-sm text-stone-500 bg-white border border-stone-200 rounded-2xl p-6 text-center">
            No hay citas agendadas todavía.
          </p>
        )}
      </div>
    </div>
  );
}
