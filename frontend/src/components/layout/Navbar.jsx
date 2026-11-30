import { LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { usuario, logout } = useAuth();
  return (
    <header className="h-14 bg-white border-b border-stone-200 px-6 flex items-center justify-between">
      <span className="text-sm font-medium text-stone-600">Panel de Gestión y Producción</span>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-stone-700">
          <UserCircle className="w-5 h-5 text-amber-600" />
          <span>{usuario?.nombre}</span>
          <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">{usuario?.rol}</span>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Salir
        </button>
      </div>
    </header>
  );
}