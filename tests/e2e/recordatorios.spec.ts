import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const reminder = (page: Page) => page.getByRole('region', { name: 'Recordatorio' });

/** Domingo 7 de marzo de 2027, con «Inglés» a un día de su meta. */
async function openAt(page: Page, time: string) {
  await page.clock.install({ time: new Date(`2027-03-07T${time}:00-05:00`) });
  await page.goto('/');
  await page.evaluate(() => {
    const id = '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d';
    const skills = [{ id, name: 'Inglés', target: 2, status: 'active', createdAt: '2027-02-10T15:00:00.000Z' }];
    const practices = [{ skillId: id, taskId: null, date: '2027-03-02', hour: 19 }];
    localStorage.setItem('gestor-tareas', JSON.stringify({ version: 3, tasks: [], skills, practices, reminders: [] }));
  });
  await page.reload();
  await expect(page.getByText('Nada para hoy.')).toBeVisible();
}

test('aparece al llegar la hora y «Practiqué hoy» lo resuelve', async ({ page }) => {
  await openAt(page, '17:58');
  await expect(reminder(page)).toHaveCount(0);
  await page.clock.fastForward('03:00');
  await expect(reminder(page)).toContainText('Inglés: te falta 1 día para tu meta y la semana termina hoy.');
  await page.reload();
  await expect(reminder(page)).toBeVisible();
  await reminder(page).getByRole('button', { name: 'Practiqué hoy' }).click();
  await expect(page.getByText('Anotado. Inglés: meta cumplida, 2 días esta semana')).toBeVisible();
  await expect(reminder(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(reminder(page)).toBeVisible();
});

test('«Hoy no» lo quita por el resto del día', async ({ page }) => {
  await openAt(page, '19:00');
  await reminder(page).getByRole('button', { name: 'Hoy no' }).click();
  await expect(reminder(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Nada para hoy.')).toBeVisible();
  await expect(reminder(page)).toHaveCount(0);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('gestor-tareas')!).reminders);
  expect(saved).toMatchObject([{ kind: 'meta', date: '2027-03-07', dismissed: true }]);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`recordatorio sin fallas automáticas de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await openAt(page, '19:00');
    await expect(reminder(page)).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
