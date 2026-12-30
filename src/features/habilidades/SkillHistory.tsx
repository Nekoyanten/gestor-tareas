import { addDays, weekStart, type LocalDate } from '@/domain/dates';
import { consistency, pastWeeks } from '@/domain/progress';
import { formatDue } from '@/features/shared/format';

type Props = { days: LocalDate[]; target: number; createdOn: LocalDate; today: LocalDate };

/** Hasta ocho semanas terminadas: una columna por semana, llena si se cumplió la meta. */
export function SkillHistory({ days, target, createdOn, today }: Props) {
  const weeks = pastWeeks(days, createdOn, today);
  if (!weeks.length) return <p className="mt-1 text-soft">Aquí verás tus semanas cuando termines la primera completa.</p>;
  const { met, total } = consistency(days, target, createdOn, today);
  return (
    <>
      <p className="mt-1 text-soft">Cumpliste {met} de {total} {total === 1 ? 'semana' : 'semanas'}.</p>
      <ol className="mt-4 flex gap-1.5">
        {weeks.map((count, i) => {
          const monday = addDays(weekStart(today), -7 * (weeks.length - i));
          return (
            <li key={monday} className="flex max-w-16 flex-1 flex-col items-center gap-1.5 text-center text-xs text-soft">
              <span className="sr-only">Semana del {formatDue(monday, today)}: {count} {count === 1 ? 'día' : 'días'}{count >= target ? ', meta cumplida' : ''}</span>
              <span aria-hidden="true" className="text-sm font-semibold text-ink tabular-nums">{count}</span>
              <span aria-hidden="true" className="flex h-16 w-full items-end overflow-hidden rounded-lg bg-sunken">
                <span className={`w-full rounded-t-sm ${count >= target ? 'bg-accent' : 'bg-control'}`} style={{ height: `${(count / 7) * 100}%` }} />
              </span>
              <span aria-hidden="true">{Number(monday.slice(8))}/{Number(monday.slice(5, 7))}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
