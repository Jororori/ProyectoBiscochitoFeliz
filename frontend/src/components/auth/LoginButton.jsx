import { LogIn } from 'lucide-react';

export default function LoginButton({ cargando }) {
  return (
    <button
      type="submit"
      disabled={cargando}
      className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#FF991A] via-[#EE7707] to-[#D65A00] hover:from-[#FFA633] hover:to-[#C75000] active:scale-[0.99] text-white font-semibold text-[15px] shadow-[0_8px_20px_-4px_rgba(230,108,0,0.55)] flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-60"
    >
      <LogIn className="w-5 h-5" strokeWidth={2.2} />
      <span>{cargando ? 'Ingresando...' : 'Iniciar Sesión'}</span>
    </button>
  );
}