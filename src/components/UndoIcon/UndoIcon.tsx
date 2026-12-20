type UndoIconProps = {
  size?: number;
};

// Seta de desfazer em contorno; herda a cor do texto (currentColor).
const UndoIcon = ({ size = 16 }: UndoIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
  </svg>
);

export default UndoIcon;
