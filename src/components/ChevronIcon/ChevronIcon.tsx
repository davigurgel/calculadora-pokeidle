type ChevronIconProps = {
  size?: number;
  className?: string;
};

// Seta para baixo em contorno; herda a cor do texto (currentColor). Girar fica com quem usa.
const ChevronIcon = ({ size = 16, className }: ChevronIconProps) => (
  <svg
    className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export default ChevronIcon;
