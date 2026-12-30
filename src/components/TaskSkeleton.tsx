export function TaskSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only">Cargando</p>
      <div className="mt-6 h-14 rounded-xl border border-line bg-surface" />
      <div className="mt-8 grid gap-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-9 rounded-lg bg-line" />)}
      </div>
    </div>
  );
}
