/** Una lista vacía invita a empezar: dice qué hacer, con un dibujo sencillo de una hoja. */
export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-control/50 px-6 py-10 text-center">
      <svg viewBox="0 0 96 72" aria-hidden="true" className="w-28 text-control">
        <rect x="22" y="8" width="52" height="58" rx="8" fill="var(--surface)" stroke="currentColor" strokeWidth="2" />
        <path d="M34 26h28M34 38h22M34 50h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".5" />
        <circle cx="72" cy="52" r="13" fill="var(--lime)" />
        <path d="m66 52 4.5 4.5L78 48" fill="none" stroke="var(--on-lime)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <p className="mt-5 font-semibold">{title}</p>
      <p className="mt-1 max-w-[36ch] text-sm text-soft">{text}</p>
    </div>
  );
}
