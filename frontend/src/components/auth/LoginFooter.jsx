export default function LoginFooter() {
  return (
    <div className="mt-7 flex flex-col items-center">
      <div className="flex items-center justify-center gap-3 w-full">
        <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#E8CEB3]" />
        <svg
          className="w-7 h-7 text-[#EA7A14]"
          viewBox="0 0 32 32"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M16 3C14.8 6 14.8 9 16 11.5C17.2 9 17.2 6 16 3Z" />
          <path d="M11 8C10.5 11 12 13.5 14.8 15C14.8 12 13.5 9.5 11 8Z" />
          <path d="M21 8C18.5 9.5 17.2 12 17.2 15C20 13.5 21.5 11 21 8Z" />
          <path d="M9 14.5C9 17.5 11 19.8 14.5 20.5C14 17.5 12 15.5 9 14.5Z" />
          <path d="M23 14.5C20 15.5 18 17.5 17.5 20.5C21 19.8 23 17.5 23 14.5Z" />
          <path d="M16 13V28" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#E8CEB3]" />
      </div>
      <p className="mt-2.5 text-[15px] italic text-[#4A2E1B] tracking-wide">
        Hornea un mejor mañana
      </p>
    </div>
  );
}