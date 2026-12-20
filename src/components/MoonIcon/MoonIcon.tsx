type MoonIconProps = {
  size?: number;
};

// Lua crescente em contorno: tema escuro. Herda a cor do texto (currentColor).
const MoonIcon = ({ size = 14 }: MoonIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z" />
  </svg>
);

export default MoonIcon;
