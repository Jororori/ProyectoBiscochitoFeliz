import { useEffect, useState } from 'react';
import { Plus, ShoppingCart, CalendarDays, ChevronDown, ChevronUp, Search } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import NuevaVentaModal from '../components/ventas/NuevaVentaModal';
import TemporadasTab from '../components/ventas/TemporadasTab';

export default function Ventas() {
  const [tab, setTab] = useState('ventas');
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [temporadas, setTemporadas] = useState([]);
  const [filtroFecha, setFiltroFecha] = useState('');
  const [expandidaId, setExpandidaId] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cargando, setCargando] = useState(true);

  const cargarTodo = async () => {
    try {
      const [resVentas, resProd, resTemp] = await Promise.all([
        axiosClient.get('/ventas?limite=60'),
        axiosClient.get('/catalogo/productos'),
        axiosClient.get('/ventas/temporadas'),
      ]);
      setVentas(resVentas.data.ventas || []);
      setProductos(resProd.data.productos || []);
      setTemporadas(resTemp.data.temporadas || []);
    } catch (err) {
      console.error('Error cargando ventas:', err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleRegistrarVenta = async (payload) => {
    await axiosClient.post('/ventas', payload);
    await cargarTodo();
  };

  const ventasFiltradas = ventas.filter((v) =>
    v.fecha.includes(filtroFecha.trim())
  );

  const totalMostrado = ventasFiltradas.reduce((acc, v) => acc + Number(v.total || 0), 0);

  if (cargando) return <p className="text-stone-500">Cargando registro de ventas...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-800">Registro de Ventas y Temporadas</h2>
          <p className="text-xs text-stone-500">
            Historial diario y campañas comerciales que alimentan la predicción de demanda
          </p>
        </div>

        <div className="flex bg-stone-200/70 p-1 rounded-xl w-fit">
          <button
            onClick={() => setTab('ventas')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              tab === 'ventas' ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            <ShoppingCart className="w-4 h-4" /> Ventas ({ventas.length})
          </button>
          <button
            onClick={() => setTab('temporadas')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              tab === 'temporadas' ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Temporadas ({temporadas.length})
          </button>
        </div>
      </div>

      {tab === 'ventas' ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="relative w-60">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={filtroFecha}
                  onChange={(e) => setFiltroFecha(e.target.value)}
                  placeholder="Filtrar fecha (ej. 2026-11)"
                  className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div className="text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg font-medium">
                Subtotal visible: S/ {totalMostrado.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
              </div>
            </div>

            <button
              onClick={() => setModalAbierto(true)}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nueva Venta
            </button>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Fecha</th>
                  <th className="px-4 py-3">Responsable</th>
                  <th className="px-4 py-3">Productos</th>
                  <th className="px-4 py-3">Unidades</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {ventasFiltradas.map((v) => {
                  const abierto = expandidaId === v.id;
                  return (
                    <>
                      <tr key={v.id} className="hover:bg-stone-50/70">
                        <td className="px-4 py-3 font-mono text-xs text-stone-500">#{v.id}</td>
                        <td className="px-4 py-3 font-medium text-stone-800">{v.fecha}</td>
                        <td className="px-4 py-3 text-stone-600">{v.usuario}</td>
                        <td className="px-4 py-3 text-stone-600">{v.cantidad_items} ítems</td>
                        <td className="px-4 py-3 font-medium text-stone-700">{v.total_unidades} und.</td>
                        <td className="px-4 py-3 text-right font-bold text-emerald-700">
                          S/ {Number(v.total).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setExpandidaId(abierto ? null : v.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            {abierto ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {abierto ? 'Ocultar' : 'Ver'}
                          </button>
                        </td>
                      </tr>
                      {abierto && (
                        <tr key={`det-${v.id}`} className="bg-amber-50/40">
                          <td colSpan="7" className="px-6 py-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {v.detalles.map((d) => (
                                <div
                                  key={d.id}
                                  className="bg-white border border-amber-200/70 rounded-lg px-3 py-2 flex items-center justify-between text-xs"
                                >
                                  <span className="font-medium text-stone-700 truncate pr-2">{d.producto}</span>
                                  <span className="text-stone-500 whitespace-nowrap">
                                    {d.cantidad} × S/ {Number(d.precio_unitario).toFixed(2)} ={' '}
                                    <strong className="text-stone-800">S/ {Number(d.subtotal).toFixed(2)}</strong>
                                  </span>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
                {ventasFiltradas.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-4 py-8 text-center text-stone-400">
                      No se encontraron ventas para ese criterio.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <TemporadasTab temporadas={temporadas} alRecargar={cargarTodo} />
      )}

      <NuevaVentaModal
        abierto={modalAbierto}
        alCerrar={() => setModalAbierto(false)}
        alGuardar={handleRegistrarVenta}
        productos={productos}
      />
    </div>
  );
}