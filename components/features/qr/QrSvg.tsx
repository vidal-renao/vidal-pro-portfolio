interface QrSvgProps {
  path: string;
  viewSize: number;
  label: string;
  className?: string;
}

/** Inline QR drawing on a white tile (scanners need dark modules on a light ground, whatever the theme). */
export function QrSvg({ path, viewSize, label, className }: QrSvgProps) {
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${viewSize} ${viewSize}`} shapeRendering="crispEdges" className={className}>
      <rect width={viewSize} height={viewSize} fill="#ffffff" />
      <path d={path} fill="#0b1220" />
    </svg>
  );
}
