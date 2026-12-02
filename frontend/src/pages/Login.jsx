// Vista de inicio de sesión del sistema Biscochito Feliz
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginWaves from '../components/auth/LoginWaves';
import BakeryWatermarks from '../components/auth/BakeryWatermarks';
import BakeryLogo from '../components/auth/BakeryLogo';
import AuthInput from '../components/auth/AuthInput';
import LoginButton from '../components/auth/LoginButton';
import LoginFooter from '../components/auth/LoginFooter';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.mensaje || 'Credenciales incorrectas o servidor desconectado.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#FFF9F2] overflow-hidden p-4">
      <LoginWaves />
      <BakeryWatermarks />

      <div className="relative z-10 w-full max-w-[440px] bg-white rounded-3xl px-8 py-10 sm:px-10 shadow-[0_20px_50px_-12px_rgba(160,92,28,0.18)] border border-[#F5E6D6]">
        <BakeryLogo />

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthInput
            icon={Mail}
            type="email"
            placeholder="Correo electrÃ³nico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <AuthInput
            icon={Lock}
            type="password"
            placeholder="ContraseÃ±a"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="pt-2">
            <LoginButton cargando={cargando} />
          </div>
        </form>

        <LoginFooter />
      </div>
    </div>
  );
}