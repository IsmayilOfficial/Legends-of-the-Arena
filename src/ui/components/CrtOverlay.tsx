export function CrtOverlay({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    >
      <div className="crt-scanlines absolute inset-0 opacity-60" />
      <div className="crt-vignette absolute inset-0" />
    </div>
  );
}
