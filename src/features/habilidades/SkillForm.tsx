'use client';

import { useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { NewSkill } from '@/domain/skills';
import { TargetPicker } from './TargetPicker';

/** `onAdd` devuelve falso si no se pudo guardar; en ese caso lo escrito se queda. */
export function SkillForm({ onAdd, onCancel }: { onAdd: (skill: NewSkill) => boolean; onCancel?: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [target, setTarget] = useState(3);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return input.current?.focus();
    onAdd({ id: crypto.randomUUID(), name: name.trim(), target });
  };

  return (
    <form onSubmit={submit} aria-label="Nueva habilidad" className="mt-7 grid gap-5 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <div>
        <label htmlFor="skill-name" className="text-sm font-semibold">¿Qué quieres practicar?</label>
        <input ref={input} id="skill-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="off" autoFocus
          placeholder="Por ejemplo, inglés" className="mt-1.5 h-12 w-full rounded-xl border border-control bg-surface px-3.5 placeholder:text-soft focus:border-accent" />
      </div>
      <TargetPicker value={target} onChange={setTarget} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Crear habilidad</Button>
        {onCancel && <Button variant="quiet" onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  );
}
