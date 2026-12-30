import Link from 'next/link';
import { WeekDots } from '@/components/ui/WeekDots';
import { isoWeekday, toLocal, type LocalDate } from '@/domain/dates';
import { consistency, weekProgress } from '@/domain/progress';
import { practiceDays, weekMarks, type Practice, type Skill } from '@/domain/skills';
import { formatConsistency, formatWeek } from '@/features/shared/format';
import { browserZone } from '@/infra/hooks';

/** La semana y la constancia de cada habilidad activa. */
export function SkillsWeek({ skills, practices, today }: { skills: Skill[]; practices: Practice[]; today: LocalDate }) {
  return (
    <section aria-labelledby="p-habilidades" className="mt-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h2 id="p-habilidades" className="text-lg font-semibold">Habilidades</h2>
      {skills.length === 0 && (
        <p className="mt-1 text-soft">
          No tienes ninguna activa. <Link href="/habilidades" className="text-ink underline underline-offset-4">Ir a Habilidades</Link>
        </p>
      )}
      <ul className="empty:hidden">
        {skills.map((skill) => {
          const days = practiceDays(practices, skill.id);
          const week = formatWeek(weekProgress(days, skill.target, today));
          const past = consistency(days, skill.target, toLocal(new Date(skill.createdAt), browserZone()).date, today);
          return (
            <li key={skill.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line py-4 last:border-b-0 last:pb-0">
              <div className="min-w-0">
                <h3 className="font-semibold [overflow-wrap:anywhere]">
                  <Link href={`/habilidades?id=${skill.id}`} className="-my-2 inline-block py-2 underline decoration-line underline-offset-4 hover:decoration-accent">{skill.name}</Link>
                </h3>
                <p className="text-soft first-letter:uppercase">{week}</p>
                {past.total > 0 && <p className="text-sm text-soft">{formatConsistency(past)}</p>}
              </div>
              <WeekDots marks={weekMarks(days, today)} today={isoWeekday(today) - 1} label={`${skill.name}: ${week}`} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
