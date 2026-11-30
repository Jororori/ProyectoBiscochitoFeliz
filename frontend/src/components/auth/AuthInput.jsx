import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function AuthInput({ icon: Icon, type = 'text', value, onChange, placeholder, required = true }) {
  const [mostrar, setMostrar] = useState(false);
  const esPassword = type === 'password';
  const tipoActual = esPassword ? (mostrar ? 'text' : 'password') : type;

  return (
    <div className="relative flex items-center">
      {Icon && (
        <span className="absolute left-3.5 text-[#4A3528] pointer-events-none">
          <Icon className="w-[18px] h-[18px]" strokeWidth={2.2} />
        </span>
      )}
      <input
        type={tipoActual}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full pl-11 pr-11 py-3 bg-white border border-[#DED4CB] rounded-xl text-sm text-[#3D1C0A] placeholder-[#8E7B6D] shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] focus:outline-none focus:border-[#EA730B] focus:ring-2 focus:ring-[#EA730B]/20 transition"
      />
      {esPassword && (
        <button
          type="button"
          onClick={() => setMostrar(!mostrar)}
          tabIndex={-1}
          className="absolute right-3.5 text-[#5C4638] hover:text-[#EA730B] transition cursor-pointer"
          aria-label={mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {mostrar ? <Eye className="w-[18px] h-[18px]" /> : <EyeOff className="w-[18px] h-[18px]" />}
        </button>
      )}
    </div>
  );
}