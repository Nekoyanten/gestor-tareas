'use client';

import type { ReactNode } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { completedDates } from '@/domain/tasks';
import { Loaded } from '@/features/shared/Loaded';
import { browserZone } from '@/infra/hooks';
import { SkillsWeek } from './SkillsWeek';
import { TasksWeek } from './TasksWeek';

/** `children` va después del resumen, cuando ya hay algo que mostrar. */
export function ProgressView({ children }: { children?: ReactNode }) {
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
            {children}
          </>
        );
      }}
    </Loaded>
  );
}
