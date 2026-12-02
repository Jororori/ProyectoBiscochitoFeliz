import { useEffect, useState } from 'react';
import { FileSpreadsheet, Download, Search } from 'lucide-react';
import axiosClient from '../api/axiosClient';

export default function Reportes() {
  const [tab, setTab] = useState('ventas');
  const [datos, setDatos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargarReporte = async (tipo = tab) => {
    setCargando(true);
    try {
      const res = await axiosClient.get(`/reportes/${tipo}`);
      setDatos(res.data.datos || []);
    } catch (err) {
      console.error('Error cargando reporte:', err);
      setDatos([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarReporte(tab);
  }, [tab]);

  const filtrados = datos.filter((row) =>
    Object.values(row).join(' ').toLowerCase().includes(busqueda.toLowerCase())
  );

  const exportarCsv = () => {
    if (filtrados.length === 0) return;
    const columnas = Object.keys(filtrados[0]);
    const filas = [
      columnas.join(','),
      ...filtrados.map((row) =>
        columnas.map((col) => `"${String(row[col] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + filas.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte_${tab}_biscochito_feliz.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columnas = filtrados.length > 0 ? Object.keys(filtrados[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-stone-800">Reportes y Exportación</h2>
          <p className="text-xs text-stone-500">Consulta datos históricos y descárgalos en formato CSV listo para Excel.</p>
        </div>

        <div className="flex bg-stone-200/70 p-1 rounded-xl w-fit">
          {[
            { id: 'ventas', label: 'Ventas' },
            { id: 'predicciones', label: 'Predicciones' },
            { id: 'produccion', label: 'Producción' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                tab === item.id ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-600 hover:text-stone-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Filtrar por producto, fecha o categoría..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-stone-300 rounded-lg text-sm"
          />
        </div>

        <button
          onClick={exportarCsv}
          disabled={filtrados.length === 0}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Exportar CSV ({filtrados.length})
        </button>
      </div>

      <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-x-auto">
        {cargando ? (
          <p className="p-6 text-sm text-stone-500">Cargando datos del reporte...</p>
        ) : filtrados.length === 0 ? (
          <div className="p-8 text-center text-stone-400 flex flex-col items-center gap-2">
            <FileSpreadsheet className="w-8 h-8 text-stone-300" />
            <p className="text-sm">No hay registros para mostrar en este reporte.</p>
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-stone-600 text-xs uppercase border-b">
              <tr>
                {columnas.map((col) => (
                  <th key={col} className="px-4 py-3 whitespace-nowrap">{col.replace(/_/g, ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtrados.slice(0, 150).map((row, idx) => (
                <tr key={idx} className="hover:bg-stone-50">
                  {columnas.map((col) => (
                    <td key={col} className="px-4 py-2.5 text-stone-700 whitespace-nowrap">{String(row[col] ?? '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}