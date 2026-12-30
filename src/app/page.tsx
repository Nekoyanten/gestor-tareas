import { SkillReminder } from '@/features/habilidades/SkillReminder';
import { TodayView } from '@/features/tasks/TodayView';

export default function TodayPage() {
  return <TodayView notice={<SkillReminder />} />;
}
