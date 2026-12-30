import { toast } from 'sonner';
import type { Workspace } from '@/domain/workspace';
import { updateData } from '@/infra/store';

/** Aplica el cambio o avisa que el navegador no pudo guardarlo. */
export function save(change: (data: Workspace) => Workspace): boolean {
  const ok = updateData(change);
  if (!ok) toast.error('No pudimos guardar en este navegador. Puede que no quede espacio.', { id: 'guardar', duration: 10_000 });
  return ok;
}
