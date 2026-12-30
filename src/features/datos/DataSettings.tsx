'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import type { LocalDate } from '@/domain/dates';
import { downloadBackup } from '@/infra/backup';
import { clearData, parseData, replaceData, type Data } from '@/infra/store';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** «3 tareas», y las habilidades solo si hay. */
const count = ({ tasks, skills }: Data) =>
  plural(tasks.length, 'tarea', 'tareas') + (skills.length ? ` y ${plural(skills.length, 'habilidad', 'habilidades')}` : '');
type Pending = { question: string; button: string; apply: () => boolean; done: string };

export function DataSettings({ data, today }: { data: Data; today: LocalDate }) {
  const file = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState('');

  const confirm = ({ apply, done }: Pending) => {
    setPending(null);
    if (apply()) toast.success(done);
    else setError('No pudimos guardar en este navegador. Puede que no quede espacio.');
  };

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    event.target.value = ''; // permite elegir el mismo archivo otra vez
    if (!chosen) return;
    const next = parseData(await chosen.text());
    setPending(null);
    if (!next) return setError('Ese archivo no es una copia de esta aplicación.');
    setError('');
    const restore: Pending = {
      question: `La copia tiene ${count(next)}. Reemplazará lo que hay ahora (${count(data)}).`,
      button: 'Reemplazar', apply: () => replaceData(next), done: 'Copia restaurada',
    };
    if (data.tasks.length || data.skills.length) setPending(restore);
    else confirm(restore);
  };

  return (
    <>
      <p className="mt-4 text-soft">
        Tienes {count(data)}. Todo está guardado solo en este navegador: nadie más lo ve, pero tampoco aparece en otro equipo.
        Si borras los datos del navegador, se pierde.
      </p>

      <section aria-labelledby="t-copia" className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h2 id="t-copia" className="text-lg font-semibold">Copia de seguridad</h2>
      <p className="mt-1 text-soft">Descarga un archivo con todo. Sirve también para pasar todo a otro equipo.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => downloadBackup(today)}>Descargar copia</Button>
        <Button variant="outline" onClick={() => file.current?.click()}>Restaurar copia</Button>
        <input ref={file} type="file" accept="application/json,.json" aria-label="Archivo de copia" tabIndex={-1} className="hidden" onChange={choose} />
      </div>
      <p role="alert" className="mt-2 text-sm text-danger empty:hidden">{error}</p>
      </section>

      <section aria-labelledby="t-borrar" className="mt-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h2 id="t-borrar" className="text-lg font-semibold">Borrar todo</h2>
      <p className="mt-1 text-soft">Elimina las tareas, las habilidades y su historial de este navegador.</p>
      <Button variant="danger" className="mt-4" onClick={() => setPending({
        question: `Se borrarán ${count(data)}. No se puede deshacer.`, button: 'Sí, borrar todo', apply: clearData, done: 'Datos borrados',
      })}>Borrar todo</Button>
      </section>

      {pending && (
        <div role="alertdialog" aria-labelledby="confirm-data" className="mt-4 rounded-2xl border border-danger/50 bg-surface p-5 shadow-card">
          <p id="confirm-data">{pending.question}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" autoFocus onClick={() => setPending(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => confirm(pending)}>{pending.button}</Button>
          </div>
        </div>
      )}
    </>
  );
}
