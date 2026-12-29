export function TaskSkeleton({ title }: { title: string }) {
  return (
    <div aria-busy="true">
      <h1 className="text-[1.75rem] font-semibold">{title}</h1>
      <p className="sr-only">Cargando</p>
      <div className="mt-6 h-14 rounded-xl border border-line bg-surface" />
      <div className="mt-8 grid gap-3">
        {[0, 1, 2].map((i) => <div key={i} className="h-9 rounded-lg bg-line" />)}
      </div>
    </div>
  );
}
