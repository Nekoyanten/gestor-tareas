import { SkillReminder } from '@/features/habilidades/SkillReminder';
import { TodayIdea } from '@/features/ideas/TodayIdea';
import { TodayView } from '@/features/tasks/TodayView';

export default function TodayPage() {
  return <TodayView notice={<><SkillReminder /><TodayIdea /></>} />;
}
