type UploadIconProps = {
  size?: number;
};

// Seta para cima saindo da bandeja: o arquivo vai do computador para o site.
const UploadIcon = ({ size = 16 }: UploadIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M12 15V4" />
    <path d="m7 9 5-5 5 5" />
    <path d="M5 20h14" />
  </svg>
);

export default UploadIcon;
