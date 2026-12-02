import { useEffect, useState } from 'react';
import { Factory, Calendar, CheckCircle2, Package, AlertTriangle } from 'lucide-react';
import axiosClient from '../api/axiosClient';

export default function Produccion() {
  const [fecha, setFecha] = useState('2026-12-24');
  const [plan, setPlan] = useState(null);
  const [cantidades, setCantidades] = useState({});
  const [registros, setRegistros] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  const cargarRegistros = async () => {
    try {
      const res = await axiosClient.get('/produccion');
      setRegistros(res.data.registros || []);
    } catch (err) {
      console.error('Error listando producción:', err);
    }
  };

  const consultarPlan = async (fechaTarget = fecha) => {
    setCargando(true);
    setMensaje('');
    try {
      const res = await axiosClient.get(`/produccion/recomendacion?fecha=${fechaTarget}`);
      setPlan(res.data);
      const iniciales = {};
      (res.data.recomendaciones || []).forEach((r) => {
        iniciales[r.producto_id] = r.cantidad_recomendada;
      });
      setCantidades(iniciales);
    } catch (err) {
      console.error('Error consultando plan:', err);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarRegistros();
    consultarPlan('2026-12-24');
  }, []);

  const registrarHorneado = async (item) => {
    const cantidadProducida = Number(cantidades[item.producto_id] ?? item.cantidad_recomendada);
    try {
      await axiosClient.post('/produccion', {
        fecha,
        producto_id: item.producto_id,
        cantidad_recomendada: item.cantidad_recomendada,
        cantidad_producida: cantidadProducida,
        prediccion_id: item.prediccion_id,
      });
      setMensaje(`Producción registrada para ${item.producto} (${cantidadProducida} u.).`);
      await cargarRegistros();
    } catch (err) {
      console.error('Error registrando producción:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-800">Planificación de Producción</h2>
          <p className="text-xs text-stone-500">Convierte las predicciones ML en lotes de horneado con margen de seguridad y control de insumos.</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            consultarPlan(fecha);
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-lg text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={cargando}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold cursor-pointer"
          >
            {cargando ? 'Consultando...' : 'Ver Plan'}
          </button>
        </form>
      </div>

      {mensaje && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">{mensaje}</div>}

      {/* Recomendaciones de horneado */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-sm text-stone-800">
            <Factory className="w-4 h-4 text-amber-600" />
            <span>Plan Recomendado para {fecha}</span>
          </div>
          {plan && (
            <span className="text-xs bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-medium">
              Margen de seguridad: +{plan.margen_seguridad_aplicado}
            </span>
          )}
        </div>

        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b">
            <tr>
              <th className="px-4 py-3">Producto</th>
              <th className="px-4 py-3 text-right">Demanda ML</th>
              <th className="px-4 py-3 text-right">Sugerido (+Margen)</th>
              <th className="px-4 py-3 text-right">Producido Real</th>
              <th className="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {(plan?.recomendaciones || []).map((r) => (
              <tr key={r.producto_id} className="hover:bg-stone-50">
                <td className="px-4 py-2.5 font-medium text-stone-800">{r.producto}</td>
                <td className="px-4 py-2.5 text-right text-stone-600">{r.cantidad_estimada} u.</td>
                <td className="px-4 py-2.5 text-right font-bold text-amber-700">{r.cantidad_recomendada} u.</td>
                <td className="px-4 py-2.5 text-right">
                  <input
                    type="number"
                    min="0"
                    value={cantidades[r.producto_id] ?? r.cantidad_recomendada}
                    onChange={(e) => setCantidades({ ...cantidades, [r.producto_id]: e.target.value })}
                    className="w-24 px-2 py-1 border border-stone-300 rounded-lg text-right text-sm"
                  />
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    onClick={() => registrarHorneado(r)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Registrar
                  </button>
                </td>
              </tr>
            ))}
            {(!plan || plan.recomendaciones.length === 0) && (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center text-stone-400">
                  No hay predicciones para {fecha}. Genera primero una predicción en el módulo <b>Predicción ML</b>.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Requerimiento de insumos basado en recetas */}
      {plan?.insumos_requeridos?.length > 0 && (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-stone-200 flex items-center gap-2 font-semibold text-sm text-stone-800">
            <Package className="w-4 h-4 text-amber-600" />
            <span>Insumos Requeridos para este Lote</span>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b">
              <tr>
                <th className="px-4 py-2.5">Insumo</th>
                <th className="px-4 py-2.5 text-right">Requerido</th>
                <th className="px-4 py-2.5 text-right">Stock Actual</th>
                <th className="px-4 py-2.5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {plan.insumos_requeridos.map((ins) => (
                <tr key={ins.id} className="hover:bg-stone-50">
                  <td className="px-4 py-2.5 font-medium text-stone-800">{ins.nombre}</td>
                  <td className="px-4 py-2.5 text-right">{ins.cantidad_requerida} {ins.unidad_medida}</td>
                  <td className="px-4 py-2.5 text-right text-stone-600">{ins.stock_actual} {ins.unidad_medida}</td>
                  <td className="px-4 py-2.5 text-right">
                    {ins.faltante > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        <AlertTriangle className="w-3 h-3" /> Falta {ins.faltante} {ins.unidad_medida}
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Stock suficiente</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Historial de producción registrada */}
      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
        <div className="px-5 py-3.5 border-b border-stone-200 font-semibold text-sm text-stone-800">
          Historial de Producción y Sobrantes ({registros.length})
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b">
            <tr>
              <th className="px-4 py-2.5">Fecha</th>
              <th className="px-4 py-2.5">Producto</th>
              <th className="px-4 py-2.5 text-right">Recomendado</th>
              <th className="px-4 py-2.5 text-right">Producido</th>
              <th className="px-4 py-2.5 text-right">Sobrante</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {registros.map((reg) => (
              <tr key={reg.id} className="hover:bg-stone-50">
                <td className="px-4 py-2 text-stone-600">{reg.fecha}</td>
                <td className="px-4 py-2 font-medium text-stone-800">{reg.producto}</td>
                <td className="px-4 py-2 text-right text-stone-600">{reg.cantidad_recomendada}</td>
                <td className="px-4 py-2 text-right font-semibold text-stone-800">{reg.cantidad_producida}</td>
                <td className="px-4 py-2 text-right font-semibold text-amber-700">{reg.cantidad_sobrante}</td>
              </tr>
            ))}
            {registros.length === 0 && (
              <tr>
                <td colSpan="5" className="px-4 py-6 text-center text-stone-400">Aún no hay lotes registrados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}