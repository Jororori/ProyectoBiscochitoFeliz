import { useState } from 'react';
import { X, Plus, Trash2, ShoppingCart } from 'lucide-react';

export default function NuevaVentaModal({ abierto, alCerrar, alGuardar, productos }) {
  const hoy = new Date().toISOString().slice(0, 10);
  const [fecha, setFecha] = useState(hoy);
  const [productoId, setProductoId] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  if (!abierto) return null;

  const productosActivos = productos.filter((p) => p.activo);

  const agregarAlCarrito = () => {
    setError('');
    const idSel = Number(productoId || productosActivos[0]?.id);
    const prod = productosActivos.find((p) => p.id === idSel);
    const cant = Number(cantidad);
    if (!prod || cant <= 0) return;

    setCarrito((prev) => {
      const existe = prev.find((i) => i.producto_id === prod.id);
      if (existe) {
        return prev.map((i) =>
          i.producto_id === prod.id
            ? { ...i, cantidad: i.cantidad + cant }
            : i
        );
      }
      return [
        ...prev,
        {
          producto_id: prod.id,
          nombre: prod.nombre,
          precio_unitario: Number(prod.precio_venta),
          cantidad: cant,
        },
      ];
    });
    setCantidad(1);
  };

  const quitarItem = (id) => {
    setCarrito((prev) => prev.filter((i) => i.producto_id !== id));
  };

  const total = carrito.reduce((acc, i) => acc + i.cantidad * i.precio_unitario, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (carrito.length === 0) {
      setError('Agrega al menos un producto al detalle de la venta.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await alGuardar({
        fecha,
        items: carrito.map(({ producto_id, cantidad: cant, precio_unitario }) => ({
          producto_id,
          cantidad: cant,
          precio_unitario,
        })),
      });
      setCarrito([]);
      setFecha(hoy);
      alCerrar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'No se pudo registrar la venta.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-amber-50/70">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-700" />
            <h3 className="text-base font-bold text-stone-800">Registrar Nueva Venta</h3>
          </div>
          <button onClick={alCerrar} className="text-stone-400 hover:text-stone-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-stone-700 mb-1">Fecha</label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
                required
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-medium text-stone-700 mb-1">Producto</label>
              <select
                value={productoId || productosActivos[0]?.id || ''}
                onChange={(e) => setProductoId(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white"
              >
                {productosActivos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} (S/ {Number(p.precio_venta).toFixed(2)})
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-stone-700 mb-1">Cant.</label>
              <input
                type="number"
                min="1"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={agregarAlCarrito}
                className="w-full flex items-center justify-center gap-1 py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold text-sm rounded-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Añadir
              </button>
            </div>
          </div>

          <div className="border border-stone-200 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-xs uppercase text-stone-600 border-b border-stone-200">
                <tr>
                  <th className="px-4 py-2.5">Producto</th>
                  <th className="px-4 py-2.5 text-center">Cant.</th>
                  <th className="px-4 py-2.5 text-right">Precio</th>
                  <th className="px-4 py-2.5 text-right">Subtotal</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {carrito.map((item) => (
                  <tr key={item.producto_id}>
                    <td className="px-4 py-2.5 font-medium text-stone-800">{item.nombre}</td>
                    <td className="px-4 py-2.5 text-center">{item.cantidad}</td>
                    <td className="px-4 py-2.5 text-right text-stone-500">S/ {item.precio_unitario.toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-stone-800">
                      S/ {(item.cantidad * item.precio_unitario).toFixed(2)}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => quitarItem(item.producto_id)}
                        className="text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {carrito.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-6 text-center text-stone-400 text-xs">
                      Aún no agregas productos a esta venta.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-stone-200">
            <div>
              <span className="text-xs text-stone-500">Total a cobrar</span>
              <p className="text-2xl font-bold text-amber-800">S/ {total.toFixed(2)}</p>
            </div>
            <div className="flex gap-2">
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
                className="px-5 py-2 rounded-lg text-sm font-semibold bg-amber-600 hover:bg-amber-700 text-white cursor-pointer disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Confirmar Venta'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}