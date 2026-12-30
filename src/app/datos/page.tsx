import type { Metadata } from 'next';
import { DataView } from '@/features/datos/DataView';

export const metadata: Metadata = { title: 'Tus datos' };

export default function DataPage() {
  return (
    <>
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">Tus datos</h1>
      <DataView />
    </>
  );
}
