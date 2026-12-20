type CloseIconProps = {
  size?: number;
};

// "X" em contorno; herda a cor do texto (currentColor).
const CloseIcon = ({ size = 16 }: CloseIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export default CloseIcon;
