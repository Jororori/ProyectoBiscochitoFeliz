import { useState } from 'react';
import { CalendarDays, Plus, Trash2 } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

export default function TemporadasTab({ temporadas, alRecargar }) {
  const [nombre, setNombre] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const handleCrear = async (e) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    try {
      await axiosClient.post('/ventas/temporadas', {
        nombre,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
      });
      setNombre('');
      setFechaInicio('');
      setFechaFin('');
      await alRecargar();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al registrar temporada');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id) => {
    await axiosClient.delete(`/ventas/temporadas/${id}`);
    await alRecargar();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleCrear}
        className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm space-y-3"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
          <CalendarDays className="w-4 h-4 text-amber-600" />
          Registrar Nueva Temporada Comercial
        </div>
        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Nombre de campaña</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Día de la Madre"
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Fecha Inicio</label>
            <input
              type="date"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Fecha Fin</label>
            <input
              type="date"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={guardando}
            className="flex items-center justify-center gap-2 py-2 px-4 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-lg cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" /> Guardar Temporada
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {temporadas.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-xl border border-stone-200 p-4 shadow-sm flex items-start justify-between"
          >
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 mb-2">
                Campaña Estacional
              </span>
              <h4 className="font-bold text-stone-800">{t.nombre}</h4>
              <p className="text-xs text-stone-500 mt-1">
                Del <span className="font-medium text-stone-700">{t.fecha_inicio}</span> al{' '}
                <span className="font-medium text-stone-700">{t.fecha_fin}</span>
              </p>
            </div>
            <button
              onClick={() => handleEliminar(t.id)}
              className="text-stone-400 hover:text-red-600 transition cursor-pointer"
              title="Eliminar temporada"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {temporadas.length === 0 && (
          <p className="text-sm text-stone-400 col-span-full text-center py-6">
            No hay temporadas registradas.
          </p>
        )}
      </div>
    </div>
  );
}