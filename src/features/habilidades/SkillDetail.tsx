'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { toLocal, type LocalDate } from '@/domain/dates';
import { hasManualPractice, practiceDays, type Skill } from '@/domain/skills';
import type { Workspace } from '@/domain/workspace';
import { formatDue } from '@/features/shared/format';
import { browserZone } from '@/infra/hooks';
import { SkillHistory } from './SkillHistory';
import { SkillWeek } from './SkillWeek';
import { TargetPicker } from './TargetPicker';
import { useSkillActions } from './useSkillActions';

const card = 'mt-4 rounded-2xl border border-line bg-surface p-5 shadow-card';
const statusText = { active: '', paused: 'En pausa', achieved: 'Lograda' };

export function SkillDetail({ skill, data, today }: { skill: Skill; data: Workspace; today: LocalDate }) {
  const router = useRouter();
  const actions = useSkillActions(today);
  const [name, setName] = useState(skill.name);
  const [confirming, setConfirming] = useState(false);
  const days = practiceDays(data.practices, skill.id);
  const pending = data.tasks.filter((t) => t.skillId === skill.id && !t.completedAt);

  /** Un nombre vacío vuelve al anterior. */
  const saveName = () => {
    const next = name.trim() || skill.name;
    setName(next);
    if (next !== skill.name) actions.edit(skill.id, { name: next });
  };

  return (
    <>
      <h1 className="text-[2rem] leading-tight font-bold tracking-tight [overflow-wrap:anywhere]">{skill.name}</h1>
      {skill.status !== 'active' && <p className="mt-1 text-soft">{statusText[skill.status]}</p>}

      <section aria-labelledby="s-semana" className={`${card} mt-7`}>
        <h2 id="s-semana" className="text-lg font-semibold">Esta semana</h2>
        <SkillWeek skill={skill} days={days} today={today} onPractice={() => actions.practice(skill, true)} />
        {hasManualPractice(data.practices, skill.id, today) && (
          <Button variant="quiet" className="mt-2 -ml-4 text-sm" onClick={() => actions.practice(skill, false)}>Quitar lo que anoté hoy</Button>
        )}
      </section>

      <section aria-labelledby="s-antes" className={card}>
        <h2 id="s-antes" className="text-lg font-semibold">Semanas anteriores</h2>
        <SkillHistory days={days} target={skill.target} createdOn={toLocal(new Date(skill.createdAt), browserZone()).date} today={today} />
      </section>

      <section aria-labelledby="s-tareas" className={card}>
        <h2 id="s-tareas" className="text-lg font-semibold">Tareas pendientes</h2>
        {pending.length === 0 && <p className="mt-1 text-soft">Ninguna. Al anotar una tarea puedes elegir esta habilidad.</p>}
        <ul className="mt-2 empty:hidden">
          {pending.map((task) => (
            <li key={task.id} className="flex min-h-11 items-center justify-between gap-4 border-b border-line last:border-b-0">
              <span className="min-w-0 [overflow-wrap:anywhere]">{task.title}</span>
              {task.due && <span className="shrink-0 text-sm text-soft">{formatDue(task.due, today)}</span>}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="s-ajustes" className={card}>
        <h2 id="s-ajustes" className="text-lg font-semibold">Ajustes</h2>
        <div className="mt-4 grid gap-5">
          <div>
            <label htmlFor="skill-name" className="text-sm font-semibold">Nombre</label>
            <input id="skill-name" value={name} maxLength={60} autoComplete="off" onChange={(e) => setName(e.target.value)} onBlur={saveName}
              onKeyDown={(e) => { if (e.key === 'Enter') saveName(); }}
              className="mt-1.5 h-12 w-full rounded-xl border border-control bg-surface px-3.5 focus:border-accent" />
          </div>
          <TargetPicker value={skill.target} onChange={(target) => actions.edit(skill.id, { target })} />
          <div className="flex flex-wrap gap-2">
            {skill.status === 'active' ? (
              <>
                <Button variant="outline" onClick={() => actions.edit(skill.id, { status: 'paused' })}>Pausar</Button>
                <Button variant="outline" onClick={() => actions.edit(skill.id, { status: 'achieved' })}>Marcar como lograda</Button>
              </>
            ) : <Button variant="outline" onClick={() => actions.edit(skill.id, { status: 'active' })}>Volver a practicar</Button>}
          </div>
          <div className="border-t border-line pt-4">
            {confirming ? (
              <div role="group" aria-labelledby="confirm-skill" className="flex flex-wrap items-center gap-2">
                <p id="confirm-skill" className="mr-auto">¿Eliminarla con todo su historial? Sus tareas se conservan.</p>
                <Button variant="outline" autoFocus onClick={() => setConfirming(false)}>Cancelar</Button>
                <Button variant="danger" onClick={() => { if (actions.remove(skill.id)) router.replace('/habilidades'); }}>Sí, eliminar</Button>
              </div>
            ) : <Button variant="quietDanger" className="-ml-4" onClick={() => setConfirming(true)}>Eliminar habilidad</Button>}
          </div>
        </div>
      </section>
    </>
  );
}
