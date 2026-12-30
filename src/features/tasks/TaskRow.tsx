import type { LocalDate } from '@/domain/dates';
import type { Task } from '@/domain/tasks';
import { formatDue } from '@/features/shared/format';

type Props = { task: Task; skillName?: string; today: LocalDate; showDue: boolean; onToggle: () => void; onOpen: () => void };

export function TaskRow({ task, skillName, today, showDue, onToggle, onOpen }: Props) {
  const done = task.completedAt !== null;
  const late = !done && task.due !== null && task.due < today;
  const detail = [skillName, task.notes].filter(Boolean).join(' · ');
  return (
    <li className="flex items-start border-b border-line last:border-b-0">
      <label className="grid size-12 shrink-0 cursor-pointer place-content-center">
        <span className="sr-only">Completar: {task.title}</span>
        <input type="checkbox" className="check" checked={done} onChange={onToggle} />
      </label>
      <button type="button" onClick={onOpen} aria-haspopup="dialog"
        className="-mr-1 flex min-h-12 min-w-0 flex-1 items-center justify-between gap-4 rounded-lg py-3 pr-2 pl-1 text-left transition-colors hover:bg-sunken">
        <span className="min-w-0">
          <span data-done={done} className="strike block [overflow-wrap:anywhere]">{task.title}</span>
          {detail && <span className="mt-0.5 block truncate text-sm text-soft">{detail}</span>}
        </span>
        {showDue && task.due && (
          <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${late ? 'bg-warning-bg text-warning' : 'bg-sunken text-soft'}`}>
            {formatDue(task.due, today)}
          </span>
        )}
      </button>
    </li>
  );
}
