const letters = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Siete puntos, de lunes a domingo. `today` es la posición de hoy; el texto equivalente va en `label`. */
export function WeekDots({ marks, today, label }: { marks: boolean[]; today: number; label: string }) {
  return (
    <div role="img" aria-label={label} className="flex gap-2">
      {marks.map((done, i) => (
        <span key={i} className={`flex flex-col items-center gap-1 text-xs ${i === today ? 'font-semibold text-ink' : 'text-soft'}`}>
          <span className={`grid size-7 place-content-center rounded-full border-2 ${done ? 'border-accent bg-accent text-on-accent' : i === today ? 'border-control' : 'border-line'}`}>
            {done && <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="m6 12.5 4 4L18 8" /></svg>}
          </span>
          {letters[i]}
        </span>
      ))}
    </div>
  );
}
