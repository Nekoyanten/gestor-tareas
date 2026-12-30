'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { ChipRadio } from '@/components/ui/ChipRadio';
import { Icon } from '@/components/ui/Icon';
import type { LocalDate } from '@/domain/dates';
import type { Skill } from '@/domain/skills';
import { tomorrow, type NewTask } from '@/domain/tasks';

const choices = { hoy: 'Hoy', mañana: 'Mañana', nunca: 'Sin fecha', otra: 'Otra fecha' };
type Choice = keyof typeof choices;
type Props = {
  today: LocalDate;
  /** Habilidades activas. */
  skills: Skill[];
  defaultChoice: 'hoy' | 'nunca';
  autoFocus: boolean;
  /** Devuelve falso si no se pudo guardar. */
  onAdd: (task: NewTask) => boolean;
};

export function QuickAdd({ today, skills, defaultChoice, autoFocus, onAdd }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [choice, setChoice] = useState<Choice>(defaultChoice);
  const [skillId, setSkillId] = useState('');
  const [date, setDate] = useState(today);

  useEffect(() => {
    const focusOnN = (event: KeyboardEvent) => {
      const busy = event.target instanceof Element && event.target.closest('input:not([type=checkbox], [type=radio]), textarea, select, dialog');
      if (event.key.toLowerCase() !== 'n' || event.ctrlKey || event.metaKey || event.altKey || busy) return;
      event.preventDefault();
      input.current?.focus();
    };
    document.addEventListener('keydown', focusOnN);
    return () => document.removeEventListener('keydown', focusOnN);
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const field = input.current!;
    field.focus();
    const title = field.value.trim();
    if (!title) return;
    const due = { hoy: today, mañana: tomorrow(today), nunca: null, otra: date || null }[choice];
    if (!onAdd({ id: crypto.randomUUID(), title, due, skillId: skillId || null })) return; // lo escrito se queda en el campo
    field.value = '';
    setChoice(defaultChoice);
    setSkillId('');
  };

  return (
    <form onSubmit={submit} aria-label="Nueva tarea" className="mt-7 rounded-2xl border border-line bg-surface shadow-card transition-colors focus-within:border-accent">
      <div className="flex items-center gap-2 pr-2 pl-4">
        <Icon name="mas" className="size-5 shrink-0 text-soft" />
        <input ref={input} name="title" type="text" maxLength={200} autoComplete="off" enterKeyHint="done" autoFocus={autoFocus}
          aria-label="Nueva tarea" aria-keyshortcuts="n" placeholder={defaultChoice === 'hoy' ? 'Nueva tarea para hoy' : 'Nueva tarea'}
          className="peer h-14 min-w-0 flex-1 bg-transparent pr-2 text-[1.05rem] outline-none placeholder:text-soft" />
        <Button type="submit" className="peer-placeholder-shown:invisible">Agregar</Button>
      </div>
      <div className="hidden flex-wrap items-center gap-2 border-t border-line px-3 py-3 [form:has(input[name=title]:not(:placeholder-shown))_&]:flex">
        <fieldset className="contents">
          <legend className="sr-only">¿Para cuándo?</legend>
          {(Object.keys(choices) as Choice[]).map((option) => (
            <ChipRadio key={option} name="when" checked={choice === option} onChange={() => setChoice(option)}>{choices[option]}</ChipRadio>
          ))}
          {choice === 'otra' && (
            <input type="date" aria-label="Fecha" value={date} onChange={(e) => setDate(e.target.value)} className="h-10 rounded-full border border-control bg-surface px-3.5 text-sm" />
          )}
        </fieldset>
        {skills.length > 0 && (
          <select aria-label="Habilidad" value={skillId} onChange={(e) => setSkillId(e.target.value)} className="h-10 max-w-full rounded-full border border-control bg-surface px-3 text-sm">
            <option value="">Sin habilidad</option>
            {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        )}
      </div>
    </form>
  );
}
