import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { usuario, cargando } = useAuth();
  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center text-stone-500">
        Verificando sesiÃƒÂ³n...
      </div>
    );
  }
  if (!usuario) return <Navigate to="/login" replace />;
  return children;
}