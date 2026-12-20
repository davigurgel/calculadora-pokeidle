type DownloadIconProps = {
  size?: number;
};

// Seta para baixo entrando na bandeja: o arquivo sai do site para o computador.
const DownloadIcon = ({ size = 16 }: DownloadIconProps) => (
  <svg
    width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"
  >
    <path d="M12 4v11" />
    <path d="m7 10 5 5 5-5" />
    <path d="M5 20h14" />
  </svg>
);

export default DownloadIcon;
