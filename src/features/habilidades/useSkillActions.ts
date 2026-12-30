'use client';

import { toast } from 'sonner';
import { toLocal, type LocalDate } from '@/domain/dates';
import { weekProgress } from '@/domain/progress';
import { dismissReminder } from '@/domain/reminders';
import { addPractice, addSkill, editSkill, practiceDays, removePractice, type NewSkill, type Skill, type SkillPatch } from '@/domain/skills';
import { removeSkill } from '@/domain/workspace';
import { formatWeek } from '@/features/shared/format';
import { save } from '@/features/shared/save';
import { browserZone } from '@/infra/hooks';

/** Casos de uso de las habilidades. Cada uno devuelve falso si no se pudo guardar. */
export function useSkillActions(today: LocalDate) {
  const add = (skill: NewSkill) => save((data) => ({ ...data, skills: addSkill(data.skills, skill, new Date()) }));

  const edit = (id: string, patch: SkillPatch) => save((data) => ({ ...data, skills: editSkill(data.skills, id, patch) }));

  const practice = (skill: Skill, practiced: boolean): boolean => {
    let days: LocalDate[] = [];
    const ok = save((data) => {
      const practices = practiced
        ? addPractice(data.practices, skill.id, today, toLocal(new Date(), browserZone()).hour)
        : removePractice(data.practices, skill.id, today);
      days = practiceDays(practices, skill.id);
      return { ...data, practices };
    });
    if (!ok) return false;
    if (practiced) {
      toast.success(`Anotado. ${skill.name}: ${formatWeek(weekProgress(days, skill.target, today))}`,
        { id: skill.id, duration: 5000, action: { label: 'Deshacer', onClick: () => practice(skill, false) } });
    } else toast.dismiss(skill.id);
    return true;
  };

  const remove = (id: string) => {
    const ok = save((data) => removeSkill(data, id));
    if (ok) toast.success('Habilidad eliminada', { id });
    return ok;
  };

  return { add, edit, practice, remove, dismissReminder: (date: LocalDate) => save((data) => dismissReminder(data, date)) };
}
