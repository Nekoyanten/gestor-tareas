import type { Metadata, Viewport } from 'next';
import { Figtree } from 'next/font/google';
import { Toaster } from 'sonner';
import './globals.css';

const figtree = Figtree({ variable: '--font-figtree', subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'Gestor de tareas', template: '%s · Gestor de tareas' },
  description: 'Tareas, habilidades y constancia en un solo lugar.',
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
        {children}
        <Toaster theme="system" position="bottom-center" mobileOffset={{ bottom: 80 }} containerAriaLabel="Avisos" />
      </body>
    </html>
  );
}
