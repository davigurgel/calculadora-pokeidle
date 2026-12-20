type PlusIconProps = {
  size?: number;
};

// "+" em contorno; herda a cor do texto (currentColor).
const PlusIcon = ({ size = 16 }: PlusIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M12 5v14" />
    <path d="M5 12h14" />
  </svg>
);

export default PlusIcon;
