'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/Button';
import type { LocalDate } from '@/domain/dates';
import { tomorrow } from './model';
import type { NewTask } from './schema';

const DRAFT_KEY = 'tarea-sin-guardar';
/** Conserva lo escrito mientras la persona vuelve a entrar. */
export const saveDraft = (title: string) => sessionStorage.setItem(DRAFT_KEY, title);

const choices = { hoy: 'Hoy', mañana: 'Mañana', nunca: 'Sin fecha', otra: 'Otra fecha' };
type Choice = keyof typeof choices;
type Props = {
  today: LocalDate;
  defaultChoice: 'hoy' | 'nunca';
  autoFocus: boolean;
  /** Devuelve falso si no se pudo guardar. */
  onAdd: (task: NewTask) => Promise<boolean>;
};

export function QuickAdd({ today, defaultChoice, autoFocus, onAdd }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const failed = useRef<{ id: string; title: string }>(null);
  const [choice, setChoice] = useState<Choice>(defaultChoice);
  const [date, setDate] = useState(today);

  useEffect(() => {
    const draft = sessionStorage.getItem(DRAFT_KEY);
    if (draft && input.current) input.current.value = draft;
    sessionStorage.removeItem(DRAFT_KEY);

    const focusOnN = (event: KeyboardEvent) => {
      const busy = event.target instanceof Element && event.target.closest('input:not([type=checkbox], [type=radio]), textarea, select, dialog');
      if (event.key.toLowerCase() !== 'n' || event.ctrlKey || event.metaKey || event.altKey || busy) return;
      event.preventDefault();
      input.current?.focus();
    };
    document.addEventListener('keydown', focusOnN);
    return () => document.removeEventListener('keydown', focusOnN);
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const field = input.current!;
    const title = field.value.trim();
    if (!title) return field.focus();

    // Si es el mismo texto que falló, se reutiliza el id para no duplicar la tarea.
    const id = failed.current?.title === title ? failed.current.id : crypto.randomUUID();
    const due = { hoy: today, mañana: tomorrow(today), nunca: null, otra: date || null }[choice];
    field.value = '';
    setChoice(defaultChoice);
    field.focus();
    if (await onAdd({ id, title, due })) {
      if (failed.current?.id === id) failed.current = null;
      return;
    }
    failed.current = { id, title };
    setChoice(choice);
    if (!field.value) field.value = title;
  };

  return (
    <form onSubmit={submit} aria-label="Nueva tarea" className="mt-6 rounded-xl border border-control bg-surface focus-within:border-accent">
      <div className="flex items-center gap-2 pr-1.5">
        <input ref={input} name="title" type="text" maxLength={200} autoComplete="off" enterKeyHint="done" autoFocus={autoFocus}
          aria-label="Nueva tarea" aria-keyshortcuts="n" placeholder={defaultChoice === 'hoy' ? 'Nueva tarea para hoy' : 'Nueva tarea'}
          className="peer h-14 min-w-0 flex-1 rounded-xl bg-transparent px-4 outline-none placeholder:text-soft" />
        <Button type="submit" className="peer-placeholder-shown:invisible">Agregar</Button>
      </div>
      <fieldset className="hidden flex-wrap items-center gap-2 px-4 pb-3 [form:has(input[name=title]:not(:placeholder-shown))_&]:flex">
        <legend className="sr-only">¿Para cuándo?</legend>
        {(Object.keys(choices) as Choice[]).map((option) => (
          <label key={option} className="inline-flex min-h-11 items-center rounded-lg border border-line px-3 text-sm text-soft has-checked:border-accent has-checked:font-semibold has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-accent">
            <input type="radio" name="when" className="sr-only" checked={choice === option} onChange={() => setChoice(option)} />
            {choices[option]}
          </label>
        ))}
        {choice === 'otra' && (
          <input type="date" aria-label="Fecha" value={date} onChange={(e) => setDate(e.target.value)} className="h-11 rounded-lg border border-control bg-surface px-3 text-sm" />
        )}
      </fieldset>
    </form>
  );
}
