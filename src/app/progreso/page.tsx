import type { Metadata } from 'next';
import { IdeaList } from '@/features/ideas/IdeaList';
import { ProgressView } from '@/features/progreso/ProgressView';

export const metadata: Metadata = { title: 'Progreso' };

export default function ProgressPage() {
  return (
    <>
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight">Progreso</h1>
      <ProgressView>
        <IdeaList />
      </ProgressView>
    </>
  );
}
