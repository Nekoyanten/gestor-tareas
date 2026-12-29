'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Button } from '@/components/Button';
import type { LocalDate } from '@/domain/dates';
import type { Failure, Result } from '@/lib/result';
import { tomorrow, type Task, type TaskPatch } from './model';

type Props = {
  task: Task;
  today: LocalDate;
  onSave: (patch: TaskPatch) => Promise<Result>;
  onClose: () => void;
  /** Un guardado falló cuando el panel ya se había cerrado. */
  onLateFailure: (patch: TaskPatch, failure: Failure) => void;
  onDelete: () => void;
};

const field = 'mt-1 w-full rounded-lg border border-control bg-surface px-3';

export function TaskPanel({ task, today, onSave, onClose, onLateFailure, onDelete }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<Required<TaskPatch>>({ title: task.title, notes: task.notes, due: task.due });
  const saved = useRef(draft);
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
    // En pantallas táctiles no, para que el teclado no tape el panel.
    if (matchMedia('(pointer: fine)').matches) title.current?.focus();
  }, []);

  /** Solo los campos que cambiaron, para no pisar lo que otra persona haya editado. */
  const changes = (values: Required<TaskPatch>): TaskPatch => {
    const patch: TaskPatch = {};
    const title = values.title.trim();
    if (title && title !== saved.current.title) patch.title = title;
    if (values.notes !== saved.current.notes) patch.notes = values.notes;
    if (values.due !== saved.current.due) patch.due = values.due;
    return patch;
  };

  const save = async (values = draft) => {
    if (!values.title.trim()) setDraft({ ...values, title: saved.current.title });
    const patch = changes(values);
    if (!Object.keys(patch).length) return;
    const previous = saved.current;
    saved.current = { ...previous, ...patch };
    const result = await onSave(patch);
    if (result.ok) return setError(undefined);
    const undo = Object.fromEntries(Object.keys(patch).map((key) => [key, previous[key as keyof TaskPatch]]));
    saved.current = { ...saved.current, ...undo };
    if (dialog.current) setError(result.message);
    else onLateFailure(patch, result);
  };

  const setDue = (due: LocalDate | null) => {
    const next = { ...draft, due };
    setDraft(next);
    void save(next);
  };

  // `closedby` cierra al tocar fuera. Safari aún no lo admite, así que ahí se mide el toque.
  const closeOutside = (event: MouseEvent<HTMLDialogElement>) => {
    if ('closedBy' in HTMLDialogElement.prototype || event.target !== dialog.current) return;
    const box = dialog.current.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) dialog.current.close();
  };

  return (
    <dialog ref={dialog} {...{ closedby: 'any' }} aria-labelledby="panel-title" className="panel" onClose={() => { onClose(); void save(); }} onPointerDown={closeOutside}>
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
            <Button variant="outline" className="text-sm" onClick={() => setDue(today)}>Hoy</Button>
            <Button variant="outline" className="text-sm" onClick={() => setDue(tomorrow(today))}>Mañana</Button>
            <Button variant="outline" className="text-sm" onClick={() => setDue(null)}>Sin fecha</Button>
          </div>
        </div>

        <div>
          <label htmlFor="panel-notes" className="text-sm font-semibold">Notas</label>
          <textarea id="panel-notes" rows={5} maxLength={5000} value={draft.notes} className={`${field} block py-3`}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })} onBlur={() => save()} />
        </div>

        <div role="alert">
          {error && (
            <p className="flex items-center justify-between gap-3 text-sm text-danger">
              {error}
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
            <Button variant="quiet" className="-ml-4 text-danger" onClick={() => setConfirming(true)}>Eliminar tarea</Button>
          )}
        </div>
      </div>
    </dialog>
  );
}
