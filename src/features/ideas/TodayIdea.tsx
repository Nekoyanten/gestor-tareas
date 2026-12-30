'use client';

import { ideaForToday } from '@/domain/ideas';
import { browserZone, useHour, useStore, useToday } from '@/infra/hooks';
import { IdeaCard } from './IdeaCard';

/** Una sola idea, y solo los días sin recordatorio: «Hoy» muestra como máximo un aviso. */
export function TodayIdea() {
  const state = useStore();
  const today = useToday();
  const hour = useHour();
  const idea = state?.status === 'ready' && today ? ideaForToday(state.data, today, hour, browserZone()) : null;
  if (!idea || !today) return null;
  return <section aria-label="Idea" className="mt-7"><IdeaCard idea={idea} today={today} /></section>;
}
