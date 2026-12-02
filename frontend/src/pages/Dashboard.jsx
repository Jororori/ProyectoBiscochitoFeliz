// Panel principal de KPIs y gráficos de demanda diaria
import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar
} from 'recharts';
import { DollarSign, ShoppingBag, AlertTriangle, BrainCircuit } from 'lucide-react';
import axiosClient from '../api/axiosClient';

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [serie, setSerie] = useState([]);
  const [top, setTop] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosClient.get('/dashboard/resumen'),
      axiosClient.get('/dashboard/ventas-mensuales'),
      axiosClient.get('/dashboard/top-productos'),
    ])
      .then(([resKpis, resSerie, resTop]) => {
        setKpis(resKpis.data.kpis);
        setSerie(resSerie.data.serie_diaria || []);
        setTop(resTop.data.top_productos || []);
      })
      .catch((err) => console.error('Error cargando dashboard:', err))
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="text-stone-500">Cargando indicadores...</p>;

  const tarjetas = [
    {
      titulo: 'Ingresos Totales',
      valor: `S/ ${Number(kpis?.ingresos_totales || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`,
      sub: `${kpis?.total_ventas || 0} ventas registradas`,
      icon: DollarSign,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      titulo: 'Productos Activos',
      valor: kpis?.productos_activos || 0,
      sub: 'En catÃ¡logo actual',
      icon: ShoppingBag,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      titulo: 'Insumos CrÃ­ticos',
      valor: kpis?.insumos_criticos || 0,
      sub: 'Con stock bajo mÃ­nimo',
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50',
    },
    {
      titulo: 'PrecisiÃ³n IA (RÂ²)',
      valor: kpis?.modelo_activo ? `${(Number(kpis.modelo_activo.metrica_r2) * 100).toFixed(1)}%` : 'Sin entrenar',
      sub: kpis?.modelo_activo?.algoritmo || 'Entrena en PredicciÃ³n ML',
      icon: BrainCircuit,
      color: 'text-indigo-600 bg-indigo-50',
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-stone-800">Dashboard General</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tarjetas.map((t, i) => {
          const Icon = t.icon;
          return (
            <div key={i} className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-stone-500">{t.titulo}</p>
                <p className="text-2xl font-bold text-stone-800 mt-1">{t.valor}</p>
                <p className="text-xs text-stone-400 mt-1">{t.sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${t.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-stone-800 mb-4">Unidades Vendidas por DÃ­a</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={serie}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="total_unidades" name="Unidades" stroke="#d97706" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-stone-800 mb-4">Top Productos MÃ¡s Vendidos</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="producto" type="category" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="unidades_vendidas" name="Unidades" fill="#b45309" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}