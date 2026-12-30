'use client';

import { currentIdeas } from '@/domain/ideas';
import { browserZone, useStore, useToday } from '@/infra/hooks';
import { IdeaCard } from './IdeaCard';

const MAX = 3;

export function IdeaList() {
  const state = useStore();
  const today = useToday();
  const list = state?.status === 'ready' && today ? currentIdeas(state.data, today, browserZone()).slice(0, MAX) : [];
  if (!today || !list.length) return null;
  return (
    <section aria-labelledby="p-ideas" className="mt-9">
      <h2 id="p-ideas" className="mb-2.5 px-1 text-lg font-semibold">Ideas</h2>
      <ul className="grid gap-4">
        {list.map((idea) => <li key={`${idea.kind}-${idea.subject}`}><IdeaCard idea={idea} today={today} /></li>)}
      </ul>
    </section>
  );
}
