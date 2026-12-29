'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/features/auth/actions';

const links = [
  { href: '/hoy', label: 'Hoy' },
  { href: '/tareas', label: 'Tareas' },
];

export function Navigation() {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:inset-y-0 md:right-auto md:w-52 md:flex-col md:gap-1 md:border-t-0 md:border-r md:p-4">
      {links.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
          className="flex min-h-14 flex-1 items-center justify-center text-soft hover:text-ink aria-[current=page]:font-semibold aria-[current=page]:text-accent md:min-h-11 md:flex-none md:justify-start md:rounded-lg md:px-3 md:aria-[current=page]:bg-page">
          {label}
        </Link>
      ))}
      <form action={signOut} className="flex flex-1 md:mt-auto md:flex-none">
        <button className="min-h-14 flex-1 text-soft hover:text-ink md:min-h-11 md:px-3 md:text-left">Salir</button>
      </form>
    </nav>
  );
}
