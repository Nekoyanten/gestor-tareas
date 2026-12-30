export function TaskSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Cargando</p>
      <div className="mt-7 h-14 rounded-2xl border border-line bg-surface" />
      <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-line">
        {[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse bg-surface" />)}
      </div>
    </div>
  );
}
