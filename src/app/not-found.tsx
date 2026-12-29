import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-sm px-6 py-24">
      <h1 className="text-[1.75rem] font-semibold">No encontramos esto</h1>
      <p className="mt-2 text-soft">No existe, o ya no tienes acceso.</p>
      <Link href="/hoy" className="mt-6 inline-flex h-11 items-center font-semibold text-accent underline">Ir a Hoy</Link>
    </main>
  );
}
