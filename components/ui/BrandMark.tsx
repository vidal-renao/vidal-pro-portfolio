/** VIDAL ECOSYSTEM brand symbol — scalable SVG, no image download or runtime dependency. */
export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 3 119 81"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={`ve-brand-mark ${className}`}
    >
      <defs>
        <linearGradient id="ve-brand-gradient" x1="0" y1="0" x2="1" y2="0.9">
          <stop offset="0%" stopColor="#17F5E7" />
          <stop offset="48%" stopColor="#159EFF" />
          <stop offset="100%" stopColor="#BB58EE" />
        </linearGradient>
      </defs>
      <g fill="url(#ve-brand-gradient)">
        <path d="M3 7 L24 7 L52 54 L82 7 L105 7 L55.4 80 L48.9 80 Z" />
        <path d="M82 7 L116 7 L105.1 24 L71.1 24 Z" />
        <path d="M64.1 35 L106 35 L95.1 52 L53.3 52 Z" />
        <path d="M46 63 L101 63 L90.1 80 L50 80 Z" />
      </g>
    </svg>
  );
}
