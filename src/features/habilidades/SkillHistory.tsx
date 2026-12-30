import { Columns } from '@/components/ui/Columns';
import { addDays, weekStart, type LocalDate } from '@/domain/dates';
import { consistency, pastWeeks } from '@/domain/progress';
import { formatConsistency, formatDays, formatDue } from '@/features/shared/format';

type Props = { days: LocalDate[]; target: number; createdOn: LocalDate; today: LocalDate };

/** Hasta ocho semanas terminadas: una columna por semana, en color si se cumplió la meta. */
export function SkillHistory({ days, target, createdOn, today }: Props) {
  const weeks = pastWeeks(days, createdOn, today);
  if (!weeks.length) return <p className="mt-1 text-soft">Aquí verás tus semanas cuando termines la primera completa.</p>;
  return (
    <>
      <p className="mt-1 text-soft">{formatConsistency(consistency(days, target, createdOn, today))}</p>
      <Columns max={7} items={weeks.map((count, i) => {
        const monday = addDays(weekStart(today), -7 * (weeks.length - i));
        return {
          key: monday, value: count, strong: count >= target, label: `${Number(monday.slice(8))}/${Number(monday.slice(5, 7))}`,
          text: `Semana del ${formatDue(monday, today)}: ${formatDays(count)}${count >= target ? ', meta cumplida' : ''}`,
        };
      })} />
    </>
  );
}
