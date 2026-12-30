import { useSyncExternalStore } from 'react';
import { toLocal } from '@/domain/dates';
import { getState, subscribe } from './store';

/** Datos guardados, o null mientras la página carga. */
export const useStore = () => useSyncExternalStore(subscribe, getState, () => null);

export const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const everyMinute = (notify: () => void) => {
  const timer = setInterval(notify, 60_000);
  document.addEventListener('visibilitychange', notify);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', notify);
  };
};
/** Fecha local. Cambia sola si la aplicación sigue abierta después de medianoche. */
export const useToday = () => useSyncExternalStore(everyMinute, () => toLocal(new Date(), browserZone()).date, () => null);

/** Hora local, de 0 a 23, o null mientras la pestaña no está a la vista. */
export const useHour = () =>
  useSyncExternalStore(everyMinute, () => (document.hidden ? null : toLocal(new Date(), browserZone()).hour), () => null);
