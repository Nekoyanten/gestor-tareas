import type { LocalDate } from '@/domain/dates';
import { formatDue, type Task } from './model';

type Props = { task: Task; today: LocalDate; showDue: boolean; onToggle: () => void; onOpen: () => void };

export function TaskRow({ task, today, showDue, onToggle, onOpen }: Props) {
  const done = task.completedAt !== null;
  const late = !done && task.due !== null && task.due < today;
  return (
    <li className="flex items-start border-b border-line last:border-b-0">
      <label className="-ml-2.5 grid size-12 shrink-0 cursor-pointer place-content-center">
        <span className="sr-only">Completar: {task.title}</span>
        <input type="checkbox" className="check" checked={done} onChange={onToggle} />
      </label>
      <button type="button" onClick={onOpen} aria-haspopup="dialog" className="flex min-h-12 min-w-0 flex-1 items-baseline justify-between gap-4 py-3 text-left">
        <span data-done={done} className="strike min-w-0 [overflow-wrap:anywhere]">{task.title}</span>
        {showDue && task.due && (
          <span className={`shrink-0 text-sm ${late ? 'text-warning' : 'text-soft'}`}>{formatDue(task.due, today)}</span>
        )}
      </button>
    </li>
  );
}
