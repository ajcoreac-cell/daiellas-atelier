import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from './supabaseClient';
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
      {/* Header móvil */}
      <header className="md:hidden flex items-center justify-between bg-stone-900 text-white px-4 py-3 sticky top-0 z-20 print:hidden">
        <span className="font-serif text-xl font-bold tracking-wide">Daiellas</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } md:flex md:flex-col w-full md:w-64 bg-stone-900 text-stone-100 md:min-h-screen p-4 shrink-0 print:hidden`}
      >
        <div className="hidden md:block mb-8 px-2 pt-2">
          <h1 className="font-serif text-2xl font-bold tracking-wide text-white">Daiellas</h1>
          <p className="text-xs text-stone-400">Control de Atelier</p>
        </div>

        <nav className="space-y-1 flex-1">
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
          <InventarioView productos={productos} recargar={cargarDatos} />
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
// INSUMOS MODERNIZADO: Categoría + Buscador + Proveedor + Tarjetas
// =========================================================================
function InsumosView({ insumos, recargar }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [filtroProveedor, setFiltroProveedor] = useState('Todos');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    nombre: '',
    categoria: 'Insumos textiles',
    unidad: 'Yardas',
    costo_unitario: '',
    proveedor: '',
  });

  // Lista única de proveedores en orden alfabético
  const proveedores = useMemo(() => {
    const set = new Set();
    insumos.forEach((i) => {
      if (i.proveedor && i.proveedor.trim()) set.add(i.proveedor.trim());
    });
    return ['Todos', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [insumos]);

  // Filtrado y orden alfabético estricto
  const insumosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return insumos
      .filter((i) => {
        const cat = i.categoria || 'Insumos textiles';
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
    setForm({
      nombre: '',
      categoria: 'Insumos textiles',
      unidad: 'Yardas',
      costo_unitario: '',
      proveedor: '',
    });
    setMostrarForm(true);
  };

  const abrirEdicion = (ins) => {
    setEditId(ins.id);
    setForm({
      nombre: ins.nombre || '',
      categoria: ins.categoria || 'Insumos textiles',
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
        setForm({
          nombre: '',
          categoria: 'Insumos textiles',
          unidad: 'Yardas',
          costo_unitario: '',
          proveedor: '',
        });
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
      {/* Encabezado */}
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

      {/* Formulario desplegable */}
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
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="Insumos textiles">Insumos textiles</option>
            <option value="Abalorios">Abalorios</option>
          </select>
          <select
            value={form.unidad}
            onChange={(e) => setForm({ ...form, unidad: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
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

      {/* Pestañas de Categoría */}
      <div className="flex flex-wrap gap-2">
        {['Todas', 'Insumos textiles', 'Abalorios'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFiltroCategoria(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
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
          const esAbalorio = i.categoria === 'Abalorios';
          return (
            <div
              key={i.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 hover:border-stone-400 transition shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full mb-1.5 ${
                      esAbalorio
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-sky-50 text-sky-700 border border-sky-200'
                    }`}
                  >
                    {esAbalorio ? 'Abalorio' : 'Insumo textil'}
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

function InventarioView({ productos, recargar }) {
  const [form, setForm] = useState({
    nombre: '',
    categoria: 'Blusa',
    talla: 'M',
    color: '',
    stock: 1,
    costo_materiales: '',
    costo_mano_obra: '',
    precio_venta: '',
  });

  const guardar = async (e) => {
    e.preventDefault();
    const id = `PRD-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('productos_venta').insert([
      {
        id,
        nombre: form.nombre,
        categoria: form.categoria,
        talla: form.talla,
        color: form.color,
        stock: Number(form.stock) || 0,
        costo_materiales: Number(form.costo_materiales) || 0,
        costo_mano_obra: Number(form.costo_mano_obra) || 0,
        precio_venta: Number(form.precio_venta) || 0,
      },
    ]);
    if (!error) {
      setForm({
        nombre: '',
        categoria: 'Blusa',
        talla: 'M',
        color: '',
        stock: 1,
        costo_materiales: '',
        costo_mano_obra: '',
        precio_venta: '',
      });
      recargar();
    }
  };

  const eliminar = async (id) => {
    await supabase.from('productos_venta').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Inventario de Ropa para Venta</h2>
      <form onSubmit={guardar} className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input required placeholder="Nombre (ej. Blusa satinada)" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Categoría" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Talla (S, M, L...)" value={form.talla} onChange={(e) => setForm({ ...form, talla: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input placeholder="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input required type="number" step="0.01" placeholder="Costo materiales" value={form.costo_materiales} onChange={(e) => setForm({ ...form, costo_materiales: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input required type="number" step="0.01" placeholder="Costo mano de obra" value={form.costo_mano_obra} onChange={(e) => setForm({ ...form, costo_mano_obra: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <input required type="number" step="0.01" placeholder="Precio de venta" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })} className="px-3 py-2 border border-stone-300 rounded-xl text-sm" />
        <button className="md:col-span-4 bg-stone-900 text-white rounded-xl px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Guardar producto en inventario
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">Prenda</th>
              <th className="p-3">Talla / Color</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Costo Total</th>
              <th className="p-3">Precio Venta</th>
              <th className="p-3">Ganancia</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {productos.map((p) => (
              <tr key={p.id}>
                <td className="p-3 font-medium">{p.nombre}</td>
                <td className="p-3">{p.talla} {p.color && `· ${p.color}`}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3">C$ {Number(p.costo_total).toFixed(2)}</td>
                <td className="p-3 font-semibold">C$ {Number(p.precio_venta).toFixed(2)}</td>
                <td className="p-3 text-emerald-700 font-medium">C$ {Number(p.ganancia_estimada).toFixed(2)}</td>
                <td className="p-3 text-right">
                  <button onClick={() => eliminar(p.id)} className="text-stone-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
