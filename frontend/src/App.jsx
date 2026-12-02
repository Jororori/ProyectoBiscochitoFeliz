import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Productos from './pages/Productos';

function EnConstruccion({ titulo }) {
  return (
    <div className="bg-white rounded-xl border border-stone-200 p-8 text-center">
      <h2 className="text-lg font-bold text-stone-800">{titulo}</h2>
      <p className="text-sm text-stone-500 mt-1">Módulo listo para implementar en el siguiente paso.</p>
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
                    <Route path="/ventas" element={<EnConstruccion titulo="Registro de Ventas y Temporadas" />} />
                    <Route path="/prediccion" element={<EnConstruccion titulo="Predicción de Demanda (ML)" />} />
                    <Route path="/produccion" element={<EnConstruccion titulo="Plan de Producción" />} />
                    <Route path="/reportes" element={<EnConstruccion titulo="Reportes Exportables" />} />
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