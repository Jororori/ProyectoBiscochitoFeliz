import { useState } from 'react';
import { Plus, AlertTriangle, CheckCircle2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

export default function InsumosTab({ insumos, alRecargar }) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    unidad_medida: 'kg',
    stock_actual: '',
    stock_minimo: '',
    costo_unitario: '',
  });
  const [guardando, setGuardando] = useState(false);

  const handleCrear = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await axiosClient.post('/catalogo/insumos', form);
      setForm({ nombre: '', unidad_medida: 'kg', stock_actual: '', stock_minimo: '', costo_unitario: '' });
      setMostrarForm(false);
      await alRecargar();
    } finally {
      setGuardando(false);
    }
  };

  const ajustarStock = async (insumo, delta) => {
    const nuevoStock = Math.max(0, Number((insumo.stock_actual + delta).toFixed(2)));
    await axiosClient.patch(`/catalogo/insumos/${insumo.id}/stock`, { stock_actual: nuevoStock });
    await alRecargar();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-500">Control de materia prima y alertas de stock mínimo</p>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium rounded-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nuevo Insumo
        </button>
      </div>

      {mostrarForm && (
        <form onSubmit={handleCrear} className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-stone-700 mb-1">Nombre</label>
            <input
              type="text"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              placeholder="Ej. Harina Especial"
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Unidad</label>
            <input
              type="text"
              value={form.unidad_medida}
              onChange={(e) => setForm({ ...form, unidad_medida: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Stock Actual</label>
            <input
              type="number"
              step="0.1"
              value={form.stock_actual}
              onChange={(e) => setForm({ ...form, stock_actual: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Stock Mínimo</label>
            <input
              type="number"
              step="0.1"
              value={form.stock_minimo}
              onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              step="0.01"
              placeholder="Costo S/"
              value={form.costo_unitario}
              onChange={(e) => setForm({ ...form, costo_unitario: e.target.value })}
              className="w-full px-2 py-2 bg-white border border-stone-300 rounded-lg text-sm"
              required
            />
            <button
              type="submit"
              disabled={guardando}
              className="px-3 py-2 bg-amber-600 text-white rounded-lg text-sm font-semibold cursor-pointer"
            >
              OK
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b border-stone-200">
            <tr>
              <th className="px-4 py-3">Insumo</th>
              <th className="px-4 py-3">Stock Actual</th>
              <th className="px-4 py-3">Mínimo</th>
              <th className="px-4 py-3">Costo Unit.</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Ajuste Rápido</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {insumos.map((item) => {
              const critico = item.stock_actual <= item.stock_minimo;
              return (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="px-4 py-3 font-medium text-stone-800">{item.nombre}</td>
                  <td className="px-4 py-3 font-semibold text-stone-700">
                    {item.stock_actual} {item.unidad_medida}
                  </td>
                  <td className="px-4 py-3 text-stone-500">
                    {item.stock_minimo} {item.unidad_medida}
                  </td>
                  <td className="px-4 py-3 text-stone-600">S/ {Number(item.costo_unitario).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {critico ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        <AlertTriangle className="w-3 h-3" /> Crítico
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" /> Óptimo
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      onClick={() => ajustarStock(item, -1)}
                      className="px-2 py-1 text-xs rounded border border-stone-300 hover:bg-stone-100 cursor-pointer"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => ajustarStock(item, 5)}
                      className="px-2 py-1 text-xs rounded bg-amber-100 text-amber-800 hover:bg-amber-200 font-medium cursor-pointer"
                    >
                      +5
                    </button>
                  </td>
                </tr>
              );
            })}
            {insumos.length === 0 && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-stone-400">
                  No hay insumos registrados todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}