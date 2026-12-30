import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Lunes 8 de marzo de 2027 en la mañana: una tarea aplazada, una meta alta y veinte tareas hechas a las 9 a. m. */
async function openWithIdeas(page: Page) {
  await page.clock.install({ time: new Date('2027-03-08T10:00:00-05:00') });
  await page.goto('/');
  await page.evaluate(() => {
    const skillId = '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d';
    const day = (ago: number) => new Date(Date.UTC(2027, 2, 8 - ago, 14)).toISOString();
    const task = (title: string, completedAt: string | null, postponed = 0) =>
      ({ id: crypto.randomUUID(), title, notes: '', due: null, createdAt: day(60), completedAt, postponed, skillId: null });
    const tasks = [task('Llamar al banco', null, 3), ...Array.from({ length: 20 }, (_, i) => task(`Hecha ${i}`, day(i + 1)))];
    const skills = [{ id: skillId, name: 'Inglés', target: 5, status: 'active', createdAt: day(60) }];
    const practices = [3, 4, 10, 11, 17, 18, 24, 25].map((ago) => ({ skillId, taskId: null, date: day(ago).slice(0, 10), hour: 19 }));
    localStorage.setItem('gestor-tareas', JSON.stringify({ version: 4, tasks, skills, practices, reminders: [], ideaResponses: [] }));
  });
  await page.reload();
}
const today = (page: Page) => page.getByRole('region', { name: 'Idea', exact: true });
const list = (page: Page) => page.getByRole('region', { name: 'Ideas' });

test('en Hoy sale una, abre la tarea y descansa', async ({ page }) => {
  await openWithIdeas(page);
  await expect(today(page)).toContainText('Has movido «Llamar al banco» 3 veces.');
  await today(page).getByRole('button', { name: 'Abrir tarea' }).click();
  const panel = page.getByRole('dialog', { name: 'Editar tarea' });
  await expect(panel.getByLabel('Título')).toHaveValue('Llamar al banco');
  await panel.getByLabel('Título').fill('Buscar el número del banco');
  await panel.getByRole('button', { name: 'Cerrar' }).click();
  await expect(page).toHaveURL(/\/tareas\/?$/);
  await expect(page.getByRole('checkbox', { name: 'Completar: Buscar el número del banco' })).toBeVisible();
  await page.goto('/');
  await expect(today(page)).toContainText('¿Bajamos la meta de 5 a 2?');
});

test('Progreso muestra hasta tres, cambia la meta y lo descartado no vuelve', async ({ page }) => {
  await openWithIdeas(page);
  await page.goto('/progreso');
  await expect(list(page).getByRole('listitem')).toHaveCount(3);
  await list(page).getByRole('button', { name: 'Cambiar meta' }).click();
  await expect(page.getByText('Nueva meta de Inglés: 2 días por semana')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Inglés: 0 de 2 días esta semana' })).toBeVisible();
  await list(page).getByRole('listitem').filter({ hasText: 'Llamar al banco' }).getByRole('button', { name: 'Descartar' }).click();
  await expect(list(page).getByRole('listitem')).toHaveText([/Completas el 100 % de tus tareas en la mañana/]);
  await page.reload();
  await expect(list(page).getByRole('listitem')).toHaveCount(1);
  await list(page).getByRole('button', { name: 'Entendido' }).click();
  await expect(list(page)).toHaveCount(0);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`ideas sin fallas automáticas de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await openWithIdeas(page);
    const review = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    };
    await expect(today(page)).toBeVisible();
    await review();
    await page.goto('/progreso');
    await expect(list(page)).toBeVisible();
    await review();
  });
}
