export default function BakeryWatermarks() {
  return (
    <>
      {/* Pan artesanal inferior izquierdo */}
      <svg
        className="pointer-events-none fixed bottom-2 -left-6 w-64 sm:w-80 h-auto text-[#E8C5A0]/35 select-none"
        viewBox="0 0 280 210"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M20 115C38 55 110 38 175 68C228 92 256 142 235 175C214 205 135 202 74 176C30 157 8 148 20 115Z"
          fill="currentColor"
        />
        <path d="M70 68C82 88 90 105 92 126" stroke="#FFF9F2" strokeWidth="7" strokeLinecap="round" />
        <path d="M118 68C130 88 138 106 140 128" stroke="#FFF9F2" strokeWidth="7" strokeLinecap="round" />
        <path d="M165 82C176 100 183 116 184 138" stroke="#FFF9F2" strokeWidth="7" strokeLinecap="round" />
        <path
          d="M35 158C80 182 155 190 218 176"
          stroke="#FFF9F2"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>

      {/* Espiga de trigo lado derecho */}
      <svg
        className="pointer-events-none fixed right-6 top-1/2 -translate-y-1/2 w-36 sm:w-48 h-auto text-[#E8C5A0]/40 select-none"
        viewBox="0 0 180 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M65 320C70 235 88 150 132 42"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <ellipse cx="122" cy="70" rx="11" ry="22" transform="rotate(-20 122 70)" fill="currentColor" />
        <ellipse cx="92" cy="82" rx="11" ry="22" transform="rotate(-48 92 82)" fill="currentColor" />
        <ellipse cx="132" cy="108" rx="11" ry="23" transform="rotate(28 132 108)" fill="currentColor" />
        <ellipse cx="82" cy="120" rx="11" ry="23" transform="rotate(-45 82 120)" fill="currentColor" />
        <ellipse cx="120" cy="148" rx="11" ry="23" transform="rotate(30 120 148)" fill="currentColor" />
        <ellipse cx="72" cy="162" rx="11" ry="23" transform="rotate(-42 72 162)" fill="currentColor" />
        <ellipse cx="108" cy="190" rx="11" ry="23" transform="rotate(32 108 190)" fill="currentColor" />
        <ellipse cx="64" cy="204" rx="11" ry="23" transform="rotate(-40 64 204)" fill="currentColor" />
        <ellipse cx="96" cy="232" rx="10" ry="21" transform="rotate(32 96 232)" fill="currentColor" />
      </svg>
    </>
  );
}