import { empty, STORAGE_KEY } from './store';

/** Descarga lo guardado tal como está, incluso si no se puede leer. */
export function downloadBackup(date: string) {
  const text = localStorage.getItem(STORAGE_KEY) ?? JSON.stringify(empty);
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `gestor-tareas-${date}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
