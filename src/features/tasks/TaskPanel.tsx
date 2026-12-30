'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Button } from '@/components/ui/Button';
import type { LocalDate } from '@/domain/dates';
import type { Skill } from '@/domain/skills';
import { tomorrow, type Task, type TaskPatch } from '@/domain/tasks';

type Props = {
  task: Task;
  today: LocalDate;
  /** Las que se pueden elegir. */
  skills: Skill[];
  /** Devuelve falso si no se pudo guardar. */
  onSave: (patch: TaskPatch) => boolean;
  onClose: () => void;
  onDelete: () => void;
};

const field = 'mt-1.5 w-full rounded-xl border border-control bg-surface px-3.5 focus:border-accent';

export function TaskPanel({ task, today, skills, onSave, onClose, onDelete }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Required<TaskPatch>>({ title: task.title, notes: task.notes, due: task.due, skillId: task.skillId });
  const saved = useRef(draft);
  const [error, setError] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
    // En pantallas táctiles no, para que el teclado no tape el panel.
    if (matchMedia('(pointer: fine)').matches) title.current?.focus();
  }, []);

  /** Guarda solo los campos que cambiaron. Un título vacío vuelve al anterior. */
  const save = (values = draft) => {
    const title = values.title.trim() || saved.current.title;
    if (title !== values.title) setDraft({ ...values, title });
    const patch: TaskPatch = {};
    if (title !== saved.current.title) patch.title = title;
    if (values.notes !== saved.current.notes) patch.notes = values.notes;
    if (values.due !== saved.current.due) patch.due = values.due;
    if (values.skillId !== saved.current.skillId) patch.skillId = values.skillId;
    if (!Object.keys(patch).length) return;
    const ok = onSave(patch);
    if (ok) saved.current = { ...saved.current, ...patch };
    setError(!ok);
  };

  /** Cambia un campo que se elige, no se escribe, y guarda enseguida. */
  const choose = (patch: TaskPatch) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    save(next);
  };

  // `closedby` cierra al tocar fuera. Safari aún no lo admite, así que ahí se mide el toque.
  const closeOutside = (event: MouseEvent<HTMLDialogElement>) => {
    if ('closedBy' in HTMLDialogElement.prototype || event.target !== dialog.current) return;
    const box = dialog.current.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dialog.current.close();
  };

  return (
    <dialog ref={dialog} {...{ closedby: 'any' }} aria-labelledby="panel-title" className="panel" onClose={() => { save(); onClose(); }} onPointerDown={closeOutside}>
      <div className="flex min-h-full flex-col gap-6 p-6">
        <div className="flex items-center justify-between">
          <h1 id="panel-title" className="text-lg font-semibold">Editar tarea</h1>
          <Button variant="quiet" className="-mr-4" onClick={() => dialog.current?.close()}>Cerrar</Button>
        </div>

        <div>
          <label htmlFor="panel-name" className="text-sm font-semibold">Título</label>
          <input ref={title} id="panel-name" value={draft.title} maxLength={200} autoComplete="off" className={`${field} h-12`}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })} onBlur={() => save()} />
        </div>

        <div>
          <label htmlFor="panel-due" className="text-sm font-semibold">Fecha</label>
          <input id="panel-due" type="date" value={draft.due ?? ''} className={`${field} h-12`}
            onChange={(e) => setDraft({ ...draft, due: e.target.value || null })} onBlur={() => save()} />
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="chip" onClick={() => choose({ due: today })}>Hoy</Button>
            <Button variant="chip" onClick={() => choose({ due: tomorrow(today) })}>Mañana</Button>
            <Button variant="chip" onClick={() => choose({ due: null })}>Sin fecha</Button>
          </div>
        </div>

        {skills.length > 0 && (
          <div>
            <label htmlFor="panel-skill" className="text-sm font-semibold">Habilidad</label>
            <select id="panel-skill" value={draft.skillId ?? ''} className={`${field} h-12`} onChange={(e) => choose({ skillId: e.target.value || null })}>
              <option value="">Ninguna</option>
              {skills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="panel-notes" className="text-sm font-semibold">Notas</label>
          <textarea id="panel-notes" rows={5} maxLength={5000} value={draft.notes} className={`${field} block py-3`}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })} onBlur={() => save()} />
        </div>

        <div role="alert">
          {error && (
            <p className="flex items-center justify-between gap-3 text-sm text-danger">
              No pudimos guardar en este navegador.
              <Button variant="outline" onClick={() => save()}>Reintentar</Button>
            </p>
          )}
        </div>

        <div className="mt-auto border-t border-line pt-4">
          {confirming ? (
            <div role="group" aria-labelledby="confirm-delete" className="flex flex-wrap items-center gap-2">
              <p id="confirm-delete" className="mr-auto">¿Eliminar esta tarea?</p>
              <Button variant="outline" autoFocus onClick={() => setConfirming(false)}>Cancelar</Button>
              <Button variant="danger" onClick={onDelete}>Sí, eliminar</Button>
            </div>
          ) : (
            <Button variant="quietDanger" className="-ml-4" onClick={() => setConfirming(true)}>Eliminar tarea</Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
