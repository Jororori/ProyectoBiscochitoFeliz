import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Croissant, ShoppingCart, BrainCircuit, Factory, FileSpreadsheet } from 'lucide-react';

const enlaces = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/productos', label: 'Productos', icon: Croissant },
  { to: '/ventas', label: 'Ventas', icon: ShoppingCart },
  { to: '/prediccion', label: 'Predicción ML', icon: BrainCircuit },
  { to: '/produccion', label: 'Producción', icon: Factory },
  { to: '/reportes', label: 'Reportes', icon: FileSpreadsheet },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-amber-950 text-amber-50 flex flex-col min-h-screen shrink-0">
      <div className="p-5 border-b border-amber-900">
        <h1 className="text-lg font-bold tracking-tight text-amber-300">Biscochito Feliz</h1>
        <p className="text-xs text-amber-200/70">Predicción de Demanda</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {enlaces.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                isActive ? 'bg-amber-600 text-white' : 'text-amber-100/80 hover:bg-amber-900/60'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}