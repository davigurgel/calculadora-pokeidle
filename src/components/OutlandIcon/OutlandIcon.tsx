type OutlandIconProps = {
  size?: number;
};

// Bússola em contorno, para marcar a variante de Outland; herda a cor do texto (currentColor).
const OutlandIcon = ({ size = 16 }: OutlandIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z" />
  </svg>
);

export default OutlandIcon;
