import { useEffect, useState } from 'react';
import { Plus, Search, Pencil, Power, Croissant, Package } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import ProductoModal from '../components/productos/ProductoModal';
import InsumosTab from '../components/productos/InsumosTab';

export default function Productos() {
  const [tab, setTab] = useState('productos');
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);

  const cargarTodo = async () => {
    try {
      const [resProd, resCat, resIns] = await Promise.all([
        axiosClient.get('/catalogo/productos'),
        axiosClient.get('/catalogo/categorias'),
        axiosClient.get('/catalogo/insumos'),
      ]);
      setProductos(resProd.data.productos || []);
      setCategorias(resCat.data.categorias || []);
      setInsumos(resIns.data.insumos || []);
    } catch (err) {
      console.error('Error cargando catálogo:', err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleGuardarProducto = async (datos) => {
    if (productoEditando) {
      await axiosClient.put(`/catalogo/productos/${productoEditando.id}`, datos);
    } else {
      await axiosClient.post('/catalogo/productos', datos);
    }
    await cargarTodo();
  };

  const handleToggleEstado = async (prod) => {
    await axiosClient.put(`/catalogo/productos/${prod.id}`, { activo: !prod.activo });
    await cargarTodo();
  };

  const productosFiltrados = productos.filter((p) =>
    `${p.nombre} ${p.categoria}`.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (cargando) return <p className="text-stone-500">Cargando catálogo...</p>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-800">Catálogo de Productos e Insumos</h2>
          <p className="text-xs text-stone-500">Administra la carta de panadería y la materia prima</p>
        </div>
        <div className="flex bg-stone-200/70 p-1 rounded-xl w-fit">
          <button
            onClick={() => setTab('productos')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              tab === 'productos' ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            <Croissant className="w-4 h-4" /> Productos ({productos.length})
          </button>
          <button
            onClick={() => setTab('insumos')}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
              tab === 'insumos' ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-600 hover:text-stone-800'
            }`}
          >
            <Package className="w-4 h-4" /> Insumos ({insumos.length})
          </button>
        </div>
      </div>

      {tab === 'productos' ? (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar producto o categoría..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              onClick={() => {
                setProductoEditando(null);
                setModalAbierto(true);
              }}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Nuevo Producto
            </button>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3">Precio Venta</th>
                  <th className="px-4 py-3">Costo Prod.</th>
                  <th className="px-4 py-3">Margen</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {productosFiltrados.map((p) => {
                  const margen = Number(p.precio_venta) - Number(p.costo_produccion);
                  return (
                    <tr key={p.id} className="hover:bg-stone-50/70">
                      <td className="px-4 py-3 font-medium text-stone-800">{p.nombre}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800">
                          {p.categoria}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-stone-800">S/ {Number(p.precio_venta).toFixed(2)}</td>
                      <td className="px-4 py-3 text-stone-500">S/ {Number(p.costo_produccion).toFixed(2)}</td>
                      <td className="px-4 py-3 font-medium text-emerald-700">S/ {margen.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            p.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {p.activo ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          onClick={() => {
                            setProductoEditando(p);
                            setModalAbierto(true);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-100 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Editar
                        </button>
                        <button
                          onClick={() => handleToggleEstado(p)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg cursor-pointer ${
                            p.activo
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" /> {p.activo ? 'Desactivar' : 'Activar'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <InsumosTab insumos={insumos} alRecargar={cargarTodo} />
      )}

      <ProductoModal
        abierto={modalAbierto}
        alCerrar={() => setModalAbierto(false)}
        alGuardar={handleGuardarProducto}
        productoInicial={productoEditando}
        categorias={categorias}
      />
    </div>
  );
}