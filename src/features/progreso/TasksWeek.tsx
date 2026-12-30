import { Columns } from '@/components/ui/Columns';
import { isoWeekday, type LocalDate } from '@/domain/dates';
import { tasksWeek } from '@/domain/progress';
import { formatChange, formatTasks } from '@/features/shared/format';

const weekdays = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

/** Las tareas hechas esta semana, día por día. */
export function TasksWeek({ completedOn, today }: { completedOn: LocalDate[]; today: LocalDate }) {
  const { perDay, total, before } = tasksWeek(completedOn, today);
  const now = isoWeekday(today) - 1;
  const change = formatChange(total, before);
  return (
    <section aria-labelledby="p-semana" className="mt-7 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h2 id="p-semana" className="text-lg font-semibold">Esta semana</h2>
      <p className="mt-1 text-2xl font-bold tabular-nums">{formatTasks(total)}</p>
      {change && <p className="text-soft">{change}</p>}
      <Columns max={Math.max(...perDay, 4)} items={perDay.map((count, i) => ({
        key: weekdays[i], label: weekdays[i][0].toUpperCase(), value: i > now ? null : count, current: i === now,
        text: i > now ? `${weekdays[i]}: aún no llega` : `${weekdays[i]}${i === now ? ', hoy' : ''}: ${formatTasks(count)}`,
      }))} />
    </section>
  );
}
