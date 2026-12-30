'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './ui/Icon';

const links: { href: string; label: string; icon: IconName; secondary?: boolean }[] = [
  { href: '/', label: 'Hoy', icon: 'hoy' },
  { href: '/tareas', label: 'Tareas', icon: 'tareas' },
  { href: '/habilidades', label: 'Habilidades', icon: 'habilidades' },
  { href: '/progreso', label: 'Progreso', icon: 'progreso' },
  // En el celular no cabe: ahí el enlace está al final de cada pantalla.
  { href: '/datos', label: 'Datos', icon: 'datos', secondary: true },
];

/** Columna oscura en escritorio; barra flotante abajo en el celular, donde llega el pulgar. */
export function Navigation() {
  const pathname = usePathname().replace(/(.)\/$/, '$1'); // sin la barra final
  return (
    <nav aria-label="Principal"
      className="fixed inset-x-3 bottom-3 z-10 flex rounded-2xl bg-rail p-1.5 shadow-card mb-[env(safe-area-inset-bottom)] md:inset-x-auto md:inset-y-0 md:left-0 md:mb-0 md:w-56 md:flex-col md:gap-1 md:rounded-none md:p-4 md:shadow-none">
      <p className="hidden items-center gap-2.5 px-3 pt-2 pb-8 font-semibold text-white md:flex">
        <span aria-hidden="true" className="grid size-7 place-content-center rounded-lg bg-lime text-on-lime">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
        </span>
        Gestor de tareas
      </p>
      {links.map(({ href, label, icon, secondary }) => (
        <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}
          className={`${secondary ? 'hidden md:mt-auto md:flex' : 'flex'} min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs text-on-rail transition-colors hover:text-white aria-[current=page]:bg-lime aria-[current=page]:font-semibold aria-[current=page]:text-on-lime md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-3 md:px-3 md:text-[0.95rem]`}>
          <Icon name={icon} className="size-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
