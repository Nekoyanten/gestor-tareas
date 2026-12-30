'use client';

import { useState } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import type { LocalDate } from '@/domain/dates';
import type { Skill } from '@/domain/skills';
import { toSections, type Task, type View } from '@/domain/tasks';
import { browserZone } from '@/infra/hooks';
import { QuickAdd } from './QuickAdd';
import { TaskPanel } from './TaskPanel';
import { TaskRow } from './TaskRow';
import { useTaskActions } from './useTaskActions';

const empty: Record<View, { title: string; text: string }> = {
  hoy: { title: 'Nada para hoy.', text: 'Escribe arriba lo primero que tengas en mente y presiona Enter.' },
  pendientes: { title: 'No tienes tareas pendientes.', text: 'Lo que anotes aparecerá aquí, ordenado por fecha.' },
  hechas: { title: 'Aquí verás lo que completes en los últimos 14 días.', text: 'Completa una tarea tocando su círculo.' },
};

type Props = {
  tasks: Task[];
  skills: Skill[];
  view: View;
  today: LocalDate;
  /** Tarea cuyo panel se muestra al entrar. */
  openId?: string | null;
  onPanelClose?: () => void;
};

/** Solo dibuja: las secciones salen del dominio y las acciones, de useTaskActions. */
export function TaskBoard({ tasks, skills, view, today, openId, onPanelClose }: Props) {
  const [open, setOpen] = useState<Task | null>(() => tasks.find((t) => t.id === openId) ?? null);
  const close = () => { setOpen(null); onPanelClose?.(); };
  const actions = useTaskActions(today, { announceLater: view === 'hoy' });
  const sections = toSections(tasks, view, today, browserZone());
  const shown = sections.flatMap((s) => s.tasks);
  const allDone = view === 'hoy' && shown.length > 0 && shown.every((t) => t.completedAt);
  const remove = (id: string) => { if (actions.remove(id)) close(); };

  return (
    <>
      {view !== 'hechas' && (
        <QuickAdd today={today} skills={skills.filter((s) => s.status === 'active')} defaultChoice={view === 'hoy' ? 'hoy' : 'nunca'} autoFocus={shown.length === 0} onAdd={actions.add} />
      )}
      {allDone && (
        <p className="mt-8 flex items-center gap-3 rounded-2xl bg-lime px-5 py-4 text-lg font-semibold text-on-lime">
          <span aria-hidden="true" className="text-2xl">✓</span>Terminaste lo de hoy.
        </p>
      )}
      {sections.length === 0 && <EmptyState title={empty[view].title} text={empty[view].text} />}
      {sections.map((section) => {
        const late = section.title === 'Vencidas';
        return (
          <section key={section.title} aria-label={section.title || 'Tareas hechas'} className="mt-9">
            {section.title && (
              <h2 className="mb-2.5 flex items-center gap-2 px-1 text-[0.95rem] font-semibold">
                {section.title}
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${late ? 'bg-warning-bg text-warning' : 'bg-line text-soft'}`}>
                  <span className="sr-only">: </span>{section.tasks.length}
                </span>
              </h2>
            )}
            <ul className={`rounded-2xl border bg-surface px-3 shadow-card ${late ? 'border-warning/40' : 'border-line'}`}>
              {section.tasks.map((task) => (
                <TaskRow key={task.id} task={task} skillName={skills.find((s) => s.id === task.skillId)?.name} today={today} showDue={section.title !== 'Hoy'}
                  onToggle={() => actions.toggle(task.id, !task.completedAt)} onOpen={() => setOpen(task)} />
              ))}
            </ul>
          </section>
        );
      })}
      {open && (
        <TaskPanel key={open.id} task={open} today={today} skills={skills.filter((s) => s.status === 'active' || s.id === open.skillId)} onSave={(patch) => actions.edit(open.id, patch)}
          onClose={close} onDelete={() => remove(open.id)} />
      )}
    </>
  );
}
