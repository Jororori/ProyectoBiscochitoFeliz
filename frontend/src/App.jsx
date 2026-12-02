// Enrutamiento raíz de la aplicación React (rutas públicas y protegidas)
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Prediccion from './pages/Prediccion';
import Produccion from './pages/Produccion';
import Reportes from './pages/Reportes';
import Productos from './pages/Productos';
import Ventas from './pages/Ventas';

function EnConstruccion({ titulo }) {
  return (
    <div className="bg-white rounded-xl border border-stone-200 p-8 text-center">
      <h2 className="text-lg font-bold text-stone-800">{titulo}</h2>
      <p className="text-sm text-stone-500 mt-1">MÃƒÂ³dulo listo para implementar en el siguiente paso.</p>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/productos" element={<Productos />} />
                    <Route path="/ventas" element={<Ventas />} />
                    <Route path="/prediccion" element={<Prediccion />} />} />
                    <Route path="/produccion" element={<Produccion />} />} />
                    <Route path="/reportes" element={<Reportes />} />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </MainLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}