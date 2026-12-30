import type { Idea } from '@/domain/ideas';
import { formatDays } from '@/features/shared/format';

/** El dato que la persona puede comprobar y una propuesta. Nunca una orden. */
export function formatIdea(idea: Idea): string {
  switch (idea.kind) {
    case 'sobrecarga': return `Hoy tienes ${idea.load} tareas y sueles completar ${idea.typical}. Elige las importantes y mueve el resto.`;
    case 'aplazada': return `Has movido «${idea.title}» ${idea.times} veces. ¿La divides en algo más pequeño o la quitas?`;
    case 'meta': return `En «${idea.name}» practicas cerca de ${formatDays(idea.suggested)} por semana. ¿Bajamos la meta de ${idea.current} a ${idea.suggested}?`;
    case 'momento': return `Completas el ${Math.round(idea.share * 100)} % de tus tareas en la ${idea.band}. Puede ser buen momento para lo importante.`;
  }
}

export const ideaAction: Record<Idea['kind'], string> = {
  sobrecarga: 'Ver tareas', aplazada: 'Abrir tarea', meta: 'Cambiar meta', momento: 'Entendido',
};
