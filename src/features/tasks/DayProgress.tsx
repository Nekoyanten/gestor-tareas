/** Anillo con lo hecho hoy. El número va en texto; el anillo solo lo hace visible de un vistazo. */
export function DayProgress({ done, total }: { done: number; total: number }) {
  const r = 22, length = 2 * Math.PI * r, ratio = total ? done / total : 0;
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 56 56" aria-hidden="true" className="size-14 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--line)" strokeWidth="6" />
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray={length} strokeDashoffset={length * (1 - ratio)} className="transition-[stroke-dashoffset] duration-500"
          opacity={done ? 1 : 0} />
      </svg>
      <p className="leading-tight">
        <span className="block text-xl font-semibold tabular-nums">{done} de {total}</span>
        <span className="text-sm text-soft">hechas hoy</span>
      </p>
    </div>
  );
}
