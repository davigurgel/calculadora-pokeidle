type InfoIconProps = {
  size?: number;
};

// "i" dentro de um círculo em contorno; herda a cor do texto (currentColor).
const InfoIcon = ({ size = 16 }: InfoIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-5" />
    <path d="M12 8h.01" />
  </svg>
);

export default InfoIcon;
