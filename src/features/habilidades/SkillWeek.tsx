import { Button } from '@/components/ui/Button';
import { WeekDots } from '@/components/ui/WeekDots';
import { isoWeekday, type LocalDate } from '@/domain/dates';
import { weekProgress } from '@/domain/progress';
import { weekMarks, type Skill } from '@/domain/skills';
import { formatWeek } from '@/features/shared/format';

type Props = { skill: Skill; days: LocalDate[]; today: LocalDate; onPractice: () => void };

/** La semana de una habilidad y el botón para anotar la práctica de hoy. */
export function SkillWeek({ skill, days, today, onPractice }: Props) {
  const text = formatWeek(weekProgress(days, skill.target, today));
  return (
    <>
      <p className="text-soft first-letter:uppercase">{text}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <WeekDots marks={weekMarks(days, today)} today={isoWeekday(today) - 1} label={`${skill.name}: ${text}`} />
        {days.includes(today)
          ? <p className="flex min-h-11 items-center text-sm font-semibold text-accent">Practicaste hoy</p>
          : <Button variant="outline" aria-label={`Practiqué hoy: ${skill.name}`} onClick={onPractice}>Practiqué hoy</Button>}
      </div>
    </>
  );
}
