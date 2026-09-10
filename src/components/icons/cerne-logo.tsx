// Marca do Cerne: anéis de crescimento em volta de um núcleo sólido — a
// mesma metáfora que dá nome ao produto. Segue a mesma convenção dos ícones
// lucide (traço de 2, currentColor) para pertencer ao mesmo conjunto visual.
export function CerneLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="7" strokeOpacity="0.55" />
      <circle cx="12" cy="12" r="10.2" strokeOpacity="0.3" />
    </svg>
  );
}
