import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const skillId = '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d';
const go = (page: Page, name: string) => page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name }).click();

/** Miércoles 3 de marzo de 2027, con tareas de esta semana y la anterior. */
async function openWithHistory(page: Page) {
  await page.clock.install({ time: new Date('2027-03-03T10:00:00-05:00') });
  await page.goto('/');
  await page.evaluate((id) => {
    const done = ['2027-03-01', '2027-03-01', '2027-03-02', '2027-02-22', '2027-02-26'];
    const tasks = done.map((day, i) => ({ id: crypto.randomUUID(), title: `Tarea ${i}`, notes: '', due: null,
      createdAt: '2027-02-01T15:00:00.000Z', completedAt: `${day}T15:00:00.000Z`, postponed: 0, skillId: null }));
    const skills = [{ id, name: 'Inglés', target: 2, status: 'active', createdAt: '2027-02-10T15:00:00.000Z' }];
    const practices = ['2027-02-15', '2027-02-17', '2027-02-24', '2027-03-02'].map((date) => ({ skillId: id, taskId: null, date }));
    localStorage.setItem('gestor-tareas', JSON.stringify({ version: 2, tasks, skills, practices }));
  }, skillId);
  await page.goto('/progreso');
}

test('las cifras de la semana coinciden con lo hecho', async ({ page }) => {
  await openWithHistory(page);
  const tasks = page.getByRole('region', { name: 'Esta semana' });
  await expect(tasks).toContainText('3 tareas hechas');
  await expect(tasks).toContainText('2 más que la semana pasada a esta altura');
  await expect(tasks.getByRole('listitem')).toContainText(['lunes: 2 tareas hechas', 'martes: 1 tarea hecha', 'miércoles, hoy: 0', 'jueves: aún no llega', 'viernes', 'sábado', 'domingo']);
  const skills = page.getByRole('region', { name: 'Habilidades' });
  await expect(skills.getByRole('img', { name: 'Inglés: 1 de 2 días esta semana' })).toBeVisible();
  await expect(skills).toContainText('Cumpliste 1 de 2 semanas.');
  await skills.getByRole('link', { name: 'Inglés' }).click();
  await expect(page.getByRole('heading', { name: 'Inglés', level: 1 })).toBeVisible();
});

test('empieza vacío y cuenta la primera tarea completada', async ({ page }) => {
  await page.goto('/progreso');
  await expect(page.getByText('Aquí verás tu semana cuando completes tu primera tarea.')).toBeVisible();
  await go(page, 'Hoy');
  const input = page.getByRole('textbox', { name: 'Nueva tarea' });
  await input.fill('Leer');
  await input.press('Enter');
  await page.getByRole('checkbox', { name: 'Completar: Leer' }).click();
  await go(page, 'Progreso');
  await expect(page.getByText('1 tarea hecha', { exact: true })).toBeVisible();
  await expect(page.getByText('No tienes ninguna activa.')).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`progreso sin fallas automáticas de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await openWithHistory(page);
    await expect(page.getByText('3 tareas hechas')).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
