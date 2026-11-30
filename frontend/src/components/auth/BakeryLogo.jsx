export default function BakeryLogo() {
  return (
    <div className="flex flex-col items-center text-center mb-7">
      {/* Ilustración Pan + Gorro de Chef */}
      <svg
        className="w-40 h-24 mb-1"
        viewBox="0 0 220 125"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Arco naranja decorativo */}
        <path
          d="M20 96C50 58 160 44 198 92"
          stroke="url(#arcGrad)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Gorro de chef */}
        <g transform="rotate(-12 95 45)">
          <path
            d="M66 72V54C52 52 46 39 54 28C61 19 73 20 79 26C84 14 102 12 112 22C123 18 138 27 134 40C132 48 124 53 118 54V72H66Z"
            fill="#FFFFFF"
            stroke="#3D1C0A"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M66 64C82 60 102 60 118 64"
            stroke="#3D1C0A"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M84 42C86 48 86 52 86 56M102 38C101 45 101 50 101 56"
            stroke="#D6CFC7"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Pan artesanal */}
        <path
          d="M68 95C66 74 88 58 118 59C148 60 166 76 164 95C163 102 154 104 116 104C78 104 69 102 68 95Z"
          fill="url(#breadGrad)"
          stroke="#3D1C0A"
          strokeWidth="4.2"
          strokeLinejoin="round"
        />
        {/* Cortes del pan */}
        <path d="M90 65C95 70 98 75 99 80" stroke="#FFF4E0" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M111 62C116 68 119 73 120 79" stroke="#FFF4E0" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M132 65C137 70 140 75 141 81" stroke="#FFF4E0" strokeWidth="3.5" strokeLinecap="round" />

        <defs>
          <linearGradient id="breadGrad" x1="70" y1="60" x2="155" y2="105" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFB84D" />
            <stop offset="0.55" stopColor="#F38211" />
            <stop offset="1" stopColor="#D45B00" />
          </linearGradient>
          <linearGradient id="arcGrad" x1="20" y1="90" x2="198" y2="90" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF9E2C" />
            <stop offset="1" stopColor="#DF6600" />
          </linearGradient>
        </defs>
      </svg>

      {/* Título bicolor */}
      <h1 className="text-[32px] font-bold tracking-tight leading-tight">
        <span className="text-[#3D1C0A]">Biscochito </span>
        <span className="text-[#EA730B]">Feliz</span>
      </h1>

      {/* Subtítulo con líneas laterales */}
      <div className="flex items-center justify-center gap-3 w-full mt-2">
        <span className="h-[1.5px] w-10 bg-gradient-to-r from-transparent to-[#F0B46C]" />
        <p className="text-xs sm:text-[13px] font-medium text-[#523A28] whitespace-nowrap">
          Sistema de Predicción de Demanda
        </p>
        <span className="h-[1.5px] w-10 bg-gradient-to-l from-transparent to-[#F0B46C]" />
      </div>
    </div>
  );
}