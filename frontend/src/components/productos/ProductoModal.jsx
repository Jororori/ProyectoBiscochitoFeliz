import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ProductoModal({ abierto, alCerrar, alGuardar, productoInicial, categorias }) {
  const [nombre, setNombre] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [precioVenta, setPrecioVenta] = useState('');
  const [costoProduccion, setCostoProduccion] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (productoInicial) {
      setNombre(productoInicial.nombre || '');
      setCategoriaId(productoInicial.categoria_id || '');
      setPrecioVenta(productoInicial.precio_venta ?? '');
      setCostoProduccion(productoInicial.costo_produccion ?? '');
    } else {
      setNombre('');
      setCategoriaId(categorias[0]?.id || '');
      setPrecioVenta('');
      setCostoProduccion('');
    }
  }, [productoInicial, categorias, abierto]);

  if (!abierto) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await alGuardar({
        nombre,
        categoria_id: categoriaId ? Number(categoriaId) : null,
        precio_venta: Number(precioVenta),
        costo_produccion: Number(costoProduccion),
      });
      alCerrar();
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-amber-50/60">
          <h3 className="text-base font-bold text-stone-800">
            {productoInicial ? 'Editar Producto' : 'Nuevo Producto'}
          </h3>
          <button onClick={alCerrar} className="text-stone-400 hover:text-stone-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Nombre del producto</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Pan Francés, Biscocho de Vainilla"
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Categoría</label>
            <select
              value={categoriaId}
              onChange={(e) => setCategoriaId(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Precio Venta (S/)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={precioVenta}
                onChange={(e) => setPrecioVenta(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1">Costo Prod. (S/)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={costoProduccion}
                onChange={(e) => setCostoProduccion(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={alCerrar}
              className="px-4 py-2 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}