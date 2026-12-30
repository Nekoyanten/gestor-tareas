import type { Metadata } from 'next';
import { DataView } from '@/features/datos/DataView';

export const metadata: Metadata = { title: 'Tus datos' };

export default function DataPage() {
  return (
    <>
      <h1 className="text-[1.75rem] font-semibold">Tus datos</h1>
      <DataView />
    </>
  );
}
