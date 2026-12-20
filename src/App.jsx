import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { PROCESOS_COSTURA } from './constants';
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
} from 'lucide-react';

// =========================================================================
// 1. PANTALLA DE LOGIN (Supabase Auth)
// =========================================================================
function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-stone-900 tracking-wide">
            Daiellas
          </h1>
          <p className="text-sm text-stone-500 mt-1">Control de Atelier</p>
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
// 2. APLICACIÓN PRINCIPAL
// =========================================================================
export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Datos desde Supabase
  const [clientes, setClientes] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [productos, setProductos] = useState([]);
  const [citas, setCitas] = useState([]);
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
    });

    return () => subscription.unsubscribe();
  }, []);

  // TODAS las consultas en orden alfabético
  const cargarDatos = async () => {
    if (!session) return;
    setLoadingData(true);
    const [cRes, iRes, cotRes, pRes, citRes] = await Promise.all([
      supabase.from('clientes').select('*').order('nombre', { ascending: true }),
      supabase.from('insumos').select('*').order('nombre', { ascending: true }),
      supabase.from('cotizaciones').select('*').order('cliente', { ascending: true }),
      supabase.from('productos_venta').select('*').order('nombre', { ascending: true }),
      supabase.from('citas').select('*').order('nombre_cliente', { ascending: true }),
    ]);

    if (cRes.data) setClientes(cRes.data);
    if (iRes.data) setInsumos(iRes.data);
    if (cotRes.data) setCotizaciones(cotRes.data);
    if (pRes.data) setProductos(pRes.data);
    if (citRes.data) setCitas(citRes.data);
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

  if (!session) return <LoginScreen />;

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'cotizar', label: 'Nueva Cotización', icon: PlusCircle },
    { id: 'cotizaciones', label: 'Historial y Reportes', icon: FileText },
    { id: 'medidas', label: 'Medidas', icon: Ruler },
    { id: 'citas', label: 'Calendario / Citas', icon: Calendar },
    { id: 'inventario', label: 'Inventario Ventas', icon: ShoppingBag },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'insumos', label: 'Insumos', icon: Scissors },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col md:flex-row">
      {/* Header móvil (fijo arriba) */}
      <header className="md:hidden flex items-center justify-between bg-stone-900 text-white px-4 py-3 sticky top-0 z-30 print:hidden">
        <span className="font-serif text-xl font-bold tracking-wide">Daiellas</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Abrir menú">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Fondo oscuro solo en móvil cuando el menú está abierto */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden print:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar: flotante encima de todo en móvil, fijo a la izquierda en PC */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden'
        } md:static md:flex md:flex-col flex-col w-64 max-w-[82vw] bg-stone-900 text-stone-100 md:min-h-screen p-4 shrink-0 shadow-2xl md:shadow-none print:hidden`}
      >
        <div className="flex items-center justify-between mb-8 px-2 pt-2">
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-wide text-white">Daiellas</h1>
            <p className="text-xs text-stone-400">Control de Atelier</p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-stone-400 hover:text-white p-1"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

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
            onNavigate={setActiveTab}
          />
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
          <InventarioView productos={productos} insumos={insumos} recargar={cargarDatos} />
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
function DashboardView({ clientes, insumos, cotizaciones, productos, citas, onNavigate }) {
  const cards = [
    { label: 'Citas programadas', value: citas.length, tab: 'citas' },
    { label: 'Productos en venta', value: productos.length, tab: 'inventario' },
    { label: 'Cotizaciones', value: cotizaciones.length, tab: 'cotizaciones' },
    { label: 'Clientes', value: clientes.length, tab: 'clientes' },
    { label: 'Insumos', value: insumos.length, tab: 'insumos' },
  ];

  // Recordatorios de entrega (vencidas, hoy o próximos 5 días)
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
            className="bg-white border border-stone-200 rounded-2xl p-5 text-left hover:border-stone-400 transition shadow-sm"
          >
            <p className="text-xs text-stone-500">{c.label}</p>
            <p className="text-3xl font-bold mt-2 text-stone-900">{c.value}</p>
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

      {/* Pestañas de las 4 categorías */}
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

      {/* Buscador y filtro por proveedor */}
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

      {/* Tarjetas en cuadrícula */}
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

      {insumosFiltrados.length === 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
          No se encontraron insumos con ese filtro.
        </div>
      )}
    </div>
  );
}

// =========================================================================
// INVENTARIO VENTAS: Ficha de Prenda / Receta para Reproducir
// =========================================================================
function InventarioView({ productos, insumos, recargar }) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [verProducto, setVerProducto] = useState(null);

  const [form, setForm] = useState({
    nombre: '',
    categoria: '',
    talla: '',
    color: '',
    stock: '',
    precio_venta: '',
  });

  const [idInsumo, setIdInsumo] = useState('');
  const [cantInsumo, setCantInsumo] = useState('');
  const [recetaInsumos, setRecetaInsumos] = useState([]);
  const [horasMO, setHorasMO] = useState({});

  const insumoSel = insumos.find((i) => i.id === idInsumo);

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
        insumos_receta: recetaInsumos,
        mano_obra_receta: recetaMO,
      },
    ]);
    if (!error) {
      setForm({ nombre: '', categoria: '', talla: '', color: '', stock: '', precio_venta: '' });
      setRecetaInsumos([]);
      setHorasMO({});
      setMostrarForm(false);
      recargar();
    } else {
      alert('Error al guardar: ' + error.message);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta prenda del inventario?')) return;
    await supabase.from('productos_venta').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Inventario de Ropa para Venta</h2>
          <p className="text-xs text-stone-500">
            Guarda la receta exacta de insumos y mano de obra para reproducir cualquier prenda
          </p>
        </div>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="bg-stone-900 hover:bg-stone-800 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-1.5"
        >
          {mostrarForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {mostrarForm ? 'Cerrar' : 'Nueva prenda'}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={guardar}
          className="bg-white p-5 rounded-2xl border-2 border-stone-200 space-y-5 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              required
              placeholder="Nombre de la prenda"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-2"
            />
            <input
              placeholder="Categoría"
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              placeholder="Talla"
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
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-2"
            />
          </div>

          <div className="space-y-2.5 border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold uppercase text-stone-500">
              Insumos utilizados en esta prenda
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
              Mano de obra (horas por etapa)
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
            Guardar ficha de prenda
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
                <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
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
        {productos.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-500">
            No hay prendas registradas todavía.
          </div>
        )}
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

            <div className="bg-stone-50 p-4 rounded-xl text-sm space-y-1">
              <div className="flex justify-between">
                <span>Costo elaboración:</span>
                <strong>C$ {Number(verProducto.costo_total || 0).toFixed(2)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Precio de venta:</span>
                <strong>C$ {Number(verProducto.precio_venta || 0).toFixed(2)}</strong>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Ganancia estimada:</span>
                <strong>C$ {Number(verProducto.ganancia_estimada || 0).toFixed(2)}</strong>
              </div>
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
