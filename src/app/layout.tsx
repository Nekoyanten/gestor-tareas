import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import Link from 'next/link';
import { Toaster } from 'sonner';
import { Navigation } from '@/components/Navigation';
import './globals.css';

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Gestor de tareas', template: '%s · Gestor de tareas' },
  description: 'Anota tus tareas, complétalas y practica con constancia. Sin cuenta y sin salir de tu navegador.',
};
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#eef1ec' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1411' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={`${figtree.variable} antialiased`}>
      <body className="font-sans">
        <div className="pb-28 md:pb-0 md:pl-56">
          <main className="mx-auto max-w-[680px] px-4 pt-8 pb-12 md:px-8 md:pt-14">{children}</main>
          <footer className="px-4 pb-4 text-center md:hidden">
            <Link href="/datos" className="inline-flex min-h-11 items-center text-sm text-soft underline decoration-line underline-offset-4">Tus datos y copia de seguridad</Link>
          </footer>
          <Navigation />
        </div>
        <Toaster theme="system" position="bottom-center" mobileOffset={{ bottom: 92 }} containerAriaLabel="Avisos" />
      </body>
    </html>
  );
}
