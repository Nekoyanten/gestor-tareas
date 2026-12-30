export type Column = {
  key: string;
  /** Lo que lee un lector de pantalla en lugar de la columna. */
  text: string;
  label: string;
  /** Sin valor, por ejemplo un día que no ha llegado, la columna queda vacía. */
  value: number | null;
  strong?: boolean;
  current?: boolean;
};

/** Columnas pequeñas, una por periodo, con su número encima. */
export function Columns({ items, max }: { items: Column[]; max: number }) {
  return (
    <ol className="mt-4 flex gap-1.5">
      {items.map(({ key, text, label, value, strong = true, current = false }) => (
        <li key={key} className="flex max-w-16 flex-1 flex-col items-center gap-1.5 text-center text-xs text-soft">
          <span className="sr-only">{text}</span>
          <span aria-hidden="true" className="h-5 text-sm font-semibold text-ink tabular-nums">{value}</span>
          <span aria-hidden="true" className="flex h-16 w-full items-end overflow-hidden rounded-lg bg-sunken">
            <span className={`w-full rounded-t-sm ${strong ? 'bg-accent' : 'bg-control'}`} style={{ height: `${((value ?? 0) / max) * 100}%` }} />
          </span>
          <span aria-hidden="true" className={current ? 'font-semibold text-ink' : ''}>{label}</span>
        </li>
      ))}
    </ol>
  );
}
