export default function LoginWaves() {
  return (
    <>
      {/* Onda superior izquierda */}
      <svg
        className="pointer-events-none fixed top-0 left-0 w-72 sm:w-96 h-auto select-none"
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0 0H360C325 45 270 95 190 112C110 128 50 155 0 220V0Z"
          fill="#FAD1A1"
          fillOpacity="0.65"
        />
        <path
          d="M0 0H265C235 55 180 95 110 112C55 125 22 155 0 198V0Z"
          fill="url(#waveTopGrad)"
        />
        <path
          d="M385 0C340 58 280 105 185 124C102 140 42 168 0 238"
          stroke="#F29B4B"
          strokeWidth="2.5"
          strokeOpacity="0.7"
          fill="none"
        />
        <defs>
          <linearGradient id="waveTopGrad" x1="0" y1="0" x2="260" y2="180" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF961F" />
            <stop offset="1" stopColor="#DF6700" />
          </linearGradient>
        </defs>
      </svg>

      {/* Onda inferior derecha */}
      <svg
        className="pointer-events-none fixed bottom-0 right-0 w-72 sm:w-96 h-auto select-none"
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M420 260H60C115 215 170 185 245 162C320 138 372 95 420 25V260Z"
          fill="#FAD1A1"
          fillOpacity="0.7"
        />
        <path
          d="M420 260H120C170 215 228 190 295 165C355 142 388 102 420 48V260Z"
          fill="url(#waveBottomGrad)"
        />
        <defs>
          <linearGradient id="waveBottomGrad" x1="120" y1="260" x2="420" y2="60" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F58516" />
            <stop offset="1" stopColor="#D95F00" />
          </linearGradient>
        </defs>
      </svg>
    </>
  );
}