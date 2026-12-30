import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1 className="text-[1.75rem] font-semibold">No encontramos esta página</h1>
      <Link href="/" className="mt-6 inline-flex h-11 items-center font-semibold text-accent underline">Ir a Hoy</Link>
    </>
  );
}
