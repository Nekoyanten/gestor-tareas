'use client';

import { EmptyState } from '@/components/ui/EmptyState';
import { completedDates } from '@/domain/tasks';
import { Loaded } from '@/features/shared/Loaded';
import { browserZone } from '@/infra/hooks';
import { SkillsWeek } from './SkillsWeek';
import { TasksWeek } from './TasksWeek';

export function ProgressView() {
  return (
    <Loaded>
      {({ tasks, skills, practices }, today) => {
        const completedOn = completedDates(tasks, browserZone());
        if (!completedOn.length && !practices.length) {
          return <EmptyState title="Aquí verás tu semana cuando completes tu primera tarea." text="También cuentan los días que practiques una habilidad." />;
        }
        return (
          <>
            <TasksWeek completedOn={completedOn} today={today} />
            <SkillsWeek skills={skills.filter((s) => s.status === 'active')} practices={practices} today={today} />
          </>
        );
      }}
    </Loaded>
  );
}
