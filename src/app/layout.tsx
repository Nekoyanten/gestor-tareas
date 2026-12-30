import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import { Toaster } from 'sonner';
import { Navigation } from '@/components/Navigation';
import './globals.css';

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Gestor de tareas', template: '%s · Gestor de tareas' },
  description: 'Anota tus tareas y complétalas. Sin cuenta y sin salir de tu navegador.',
};
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f8f7' },
    { media: '(prefers-color-scheme: dark)', color: '#111614' },
  ],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="es" className={`${figtree.variable} antialiased`}>
      <body className="font-sans">
        <div className="pb-24 md:pb-0 md:pl-52">
          <main className="mx-auto max-w-[640px] px-4 py-8 md:py-12">{children}</main>
          <Navigation />
        </div>
        <Toaster theme="system" position="bottom-center" mobileOffset={{ bottom: 80 }} containerAriaLabel="Avisos" />
      </body>
    </html>
  );
}
