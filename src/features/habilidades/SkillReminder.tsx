'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { reminderNow, sendReminder } from '@/domain/reminders';
import { formatReminder } from '@/features/shared/format';
import { browserZone, useHour, useStore, useToday } from '@/infra/hooks';
import { updateData } from '@/infra/store';
import { useSkillActions } from './useSkillActions';

/** Como máximo un aviso al día, desde la hora en que la persona suele practicar. */
export function SkillReminder() {
  const state = useStore();
  const today = useToday();
  const hour = useHour();
  const { practice, dismissReminder } = useSkillActions(today ?? '');
  const zone = browserZone();
  const reminder = state?.status === 'ready' && today ? reminderNow(state.data, today, hour, zone) : null;
  const isNew = reminder !== null && !reminder.sent;

  // Mostrarlo es enviarlo: queda anotado para no repetirlo y para saber si se ignoró.
  useEffect(() => {
    if (isNew && today) updateData((data) => sendReminder(data, today, hour, zone));
  }, [isNew, today, hour, zone]);

  if (!reminder || !today) return null;
  const { skill } = reminder;
  return (
    <section aria-label="Recordatorio" className="mt-7 rounded-2xl border border-accent/40 bg-surface p-5 shadow-card">
      <p>
        <Link href={`/habilidades?id=${skill.id}`} className="font-semibold underline decoration-line underline-offset-4 [overflow-wrap:anywhere] hover:decoration-accent">{skill.name}</Link>
        {`: ${formatReminder(reminder)}`}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => practice(skill, true)}>Practiqué hoy</Button>
        <Button variant="quiet" onClick={() => dismissReminder(today)}>Hoy no</Button>
      </div>
    </section>
  );
}
