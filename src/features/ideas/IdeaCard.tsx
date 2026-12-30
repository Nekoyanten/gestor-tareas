'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import type { LocalDate } from '@/domain/dates';
import { respondToIdea, type Idea, type IdeaResponse } from '@/domain/ideas';
import { editSkill } from '@/domain/skills';
import { formatDays } from '@/features/shared/format';
import { save } from '@/features/shared/save';
import { formatIdea, ideaAction } from './format';

export function IdeaCard({ idea, today }: { idea: Idea; today: LocalDate }) {
  const router = useRouter();
  const respond = (response: IdeaResponse['response']) => save((data) => respondToIdea(data, idea, response, today));

  const use = () => {
    if (idea.kind === 'meta') {
      const ok = save((data) => ({ ...respondToIdea(data, idea, 'useful', today), skills: editSkill(data.skills, idea.subject, { target: idea.suggested }) }));
      if (ok) toast.success(`Nueva meta de ${idea.name}: ${formatDays(idea.suggested)} por semana`);
      return;
    }
    respond('useful');
    if (idea.kind === 'sobrecarga') router.push('/tareas');
    if (idea.kind === 'aplazada') router.push(`/tareas?abrir=${idea.subject}`);
  };

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <p className="[overflow-wrap:anywhere]">{formatIdea(idea)}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={use}>{ideaAction[idea.kind]}</Button>
        <Button variant="quiet" onClick={() => respond('dismissed')}>Descartar</Button>
      </div>
    </div>
  );
}
