import type { Metadata } from 'next';
import { Suspense } from 'react';
import { TaskSkeleton } from '@/components/ui/TaskSkeleton';
import { SkillsView } from '@/features/habilidades/SkillsView';

export const metadata: Metadata = { title: 'Habilidades' };

export default function SkillsPage() {
  return (
    <Suspense fallback={<TaskSkeleton />}>
      <SkillsView />
    </Suspense>
  );
}
