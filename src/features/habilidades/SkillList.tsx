'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { LocalDate } from '@/domain/dates';
import { practiceDays, type SkillStatus } from '@/domain/skills';
import type { Workspace } from '@/domain/workspace';
import { SkillForm } from './SkillForm';
import { SkillWeek } from './SkillWeek';
import { useSkillActions } from './useSkillActions';

const resting: { status: SkillStatus; title: string }[] = [
  { status: 'paused', title: 'En pausa' },
  { status: 'achieved', title: 'Logradas' },
];

export function SkillList({ data, today }: { data: Workspace; today: LocalDate }) {
  const [creating, setCreating] = useState(false);
  const { add, practice } = useSkillActions(today);
  const { skills, practices } = data;
  const empty = skills.length === 0;

  return (
    <>
      <p className="mt-1 text-soft">
        {empty ? 'Elige algo que quieras practicar, por ejemplo inglés.' : 'Al completar una tarea vinculada, la práctica se anota sola.'}
      </p>
      {empty || creating
        ? <SkillForm onAdd={(skill) => { const ok = add(skill); if (ok) setCreating(false); return ok; }} onCancel={empty ? undefined : () => setCreating(false)} />
        : <Button className="mt-6" onClick={() => setCreating(true)}>Nueva habilidad</Button>}

      <ul className="mt-7 grid gap-4 empty:hidden">
        {skills.filter((s) => s.status === 'active').map((skill) => (
          <li key={skill.id} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">
              <Link href={`/habilidades?id=${skill.id}`} className="-my-2 inline-block py-2 underline decoration-line underline-offset-4 hover:decoration-accent">{skill.name}</Link>
            </h2>
            <SkillWeek skill={skill} days={practiceDays(practices, skill.id)} today={today} onPractice={() => practice(skill, true)} />
          </li>
        ))}
      </ul>

      {resting.map(({ status, title }) => {
        const group = skills.filter((s) => s.status === status);
        return group.length > 0 && (
          <section key={status} aria-label={title} className="mt-9">
            <h2 className="mb-2.5 px-1 text-[0.95rem] font-semibold">{title}</h2>
            <ul className="rounded-2xl border border-line bg-surface px-3 shadow-card">
              {group.map((skill) => (
                <li key={skill.id} className="border-b border-line last:border-b-0">
                  <Link href={`/habilidades?id=${skill.id}`} className="flex min-h-12 items-center rounded-lg px-2 [overflow-wrap:anywhere] hover:bg-sunken">{skill.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
