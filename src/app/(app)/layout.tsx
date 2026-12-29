import { ConnectionStatus } from '@/components/ConnectionStatus';
import { Navigation } from '@/components/Navigation';

export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="pb-24 md:pb-0 md:pl-52">
      <ConnectionStatus />
      <main className="mx-auto max-w-[640px] px-4 py-8 md:py-12">{children}</main>
      <Navigation />
    </div>
  );
}
