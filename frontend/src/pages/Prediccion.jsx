import { useEffect, useState } from 'react';
import { BrainCircuit, Play, Calendar, Sparkles, History } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import axiosClient from '../api/axiosClient';

export default function Prediccion() {
  const [algoritmo, setAlgoritmo] = useState('random_forest');
  const [fecha, setFecha] = useState('2026-12-24');
  const [modeloActivo, setModeloActivo] = useState(null);
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [entrenando, setEntrenando] = useState(false);
  const [prediciendo, setPrediciendo] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const cargarEstado = async () => {
    try {
      const [resMod, resHist] = await Promise.all([
        axiosClient.get('/prediccion/modelo-activo'),
        axiosClient.get('/prediccion/historial'),
      ]);
      setModeloActivo(resMod.data.modelo || null);
      setHistorial(resHist.data.historial || []);
    } catch (err) {
      console.error('Error cargando módulo de predicción:', err);
    }
  };

  useEffect(() => {
    cargarEstado();
  }, []);

  const handleEntrenar = async () => {
    setError('');
    setMensaje('');
    setEntrenando(true);
    try {
      const res = await axiosClient.post('/prediccion/entrenar', { algoritmo });
      setModeloActivo(res.data.modelo);
      setMensaje(`Modelo ${res.data.modelo.algoritmo} entrenado con ${res.data.filas_entrenamiento} registros históricos.`);
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al entrenar el modelo.');
    } finally {
      setEntrenando(false);
    }
  };

  const handlePredecir = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setPrediciendo(true);
    try {
      const res = await axiosClient.post('/prediccion/predecir', { fecha });
      setResultado(res.data);
      setMensaje(`Predicción generada para ${fecha} (Temporada detectada: ${res.data.temporada_detectada}).`);
      await cargarEstado();
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Error al generar predicción.');
    } finally {
      setPrediciendo(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-stone-800">Predicción de Demanda (Machine Learning)</h2>
        <p className="text-xs text-stone-500">Entrena el modelo con el historial de ventas y estima la demanda por producto y temporada.</p>
      </div>

      {mensaje && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{mensaje}</div>}
      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tarjeta Entrenamiento */}
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-stone-800 font-semibold">
            <BrainCircuit className="w-5 h-5 text-amber-600" />
            <span>1. Entrenamiento del Modelo</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={algoritmo}
              onChange={(e) => setAlgoritmo(e.target.value)}
              className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm bg-white"
            >
              <option value="random_forest">Random Forest (Recomendado)</option>
              <option value="regresion_lineal">Regresión Lineal Multivariable</option>
            </select>
            <button
              onClick={handleEntrenar}
              disabled={entrenando}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              {entrenando ? 'Entrenando...' : 'Entrenar Modelo'}
            </button>
          </div>

          {modeloActivo ? (
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-100">
                <p className="text-[11px] text-indigo-700 font-medium">Precisión (R²)</p>
                <p className="text-lg font-bold text-indigo-900">{(Number(modeloActivo.metrica_r2) * 100).toFixed(1)}%</p>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                <p className="text-[11px] text-stone-500 font-medium">Error MAE</p>
                <p className="text-lg font-bold text-stone-800">{Number(modeloActivo.metrica_mae).toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200">
                <p className="text-[11px] text-stone-500 font-medium">Error RMSE</p>
                <p className="text-lg font-bold text-stone-800">{Number(modeloActivo.metrica_rmse).toFixed(2)}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-stone-500">Aún no hay un modelo entrenado activo.</p>
          )}
        </div>

        {/* Tarjeta Predicción por Fecha */}
        <form onSubmit={handlePredecir} className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-stone-800 font-semibold">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <span>2. Predecir Demanda para una Fecha</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-lg text-sm"
                required
              />
            </div>
            <button
              type="submit"
              disabled={prediciendo}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold disabled:opacity-60 cursor-pointer"
            >
              {prediciendo ? 'Calculando...' : 'Generar Predicción'}
            </button>
          </div>
          <p className="text-xs text-stone-500">
            Prueba fechas festivas (ej. <b>2026-12-24</b> o <b>2026-11-15</b>) para observar cómo el modelo ajusta la demanda según la temporada.
          </p>
        </form>
      </div>

      {resultado && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-stone-800 mb-3">
              Demanda Estimada ({fecha} — {resultado.temporada_detectada})
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resultado.predicciones.slice(0, 10)} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="producto" type="category" width={140} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="cantidad_estimada" name="Unidades estimadas" fill="#d97706" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto shadow-sm">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Categoría</th>
                  <th className="px-4 py-3 text-right">Unidades Estimadas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {resultado.predicciones.map((p) => (
                  <tr key={p.prediccion_id} className="hover:bg-stone-50">
                    <td className="px-4 py-2.5 font-medium text-stone-800">{p.producto}</td>
                    <td className="px-4 py-2.5 text-stone-500">{p.categoria}</td>
                    <td className="px-4 py-2.5 text-right font-bold text-amber-700">{p.cantidad_estimada} u.</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Historial de predicciones */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-stone-200 flex items-center gap-2 font-semibold text-sm text-stone-800">
          <History className="w-4 h-4 text-amber-600" />
          <span>Historial Reciente de Predicciones ({historial.length})</span>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b">
            <tr>
              <th className="px-4 py-2.5">Fecha Objetivo</th>
              <th className="px-4 py-2.5">Producto</th>
              <th className="px-4 py-2.5">Algoritmo</th>
              <th className="px-4 py-2.5 text-right">Estimación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {historial.slice(0, 20).map((h) => (
              <tr key={h.id} className="hover:bg-stone-50">
                <td className="px-4 py-2 text-stone-600">{h.fecha_prediccion}</td>
                <td className="px-4 py-2 font-medium text-stone-800">{h.producto}</td>
                <td className="px-4 py-2 text-xs text-stone-500">{h.algoritmo}</td>
                <td className="px-4 py-2 text-right font-semibold text-stone-800">{h.cantidad_estimada} u.</td>
              </tr>
            ))}
            {historial.length === 0 && (
              <tr>
                <td colSpan="4" className="px-4 py-6 text-center text-stone-400">No hay predicciones registradas todavía.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}