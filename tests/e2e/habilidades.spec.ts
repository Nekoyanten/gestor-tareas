import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const go = (page: Page, name: string) => page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name }).click();
const week = (page: Page, text: string) => page.getByRole('img', { name: text });

async function create(page: Page, name: string, target: string) {
  await page.getByLabel('¿Qué quieres practicar?').fill(name);
  await page.getByRole('radio', { name: target }).locator('..').click();
  await page.getByRole('button', { name: 'Crear habilidad' }).click();
  await expect(page.getByRole('link', { name })).toBeVisible();
}
async function addTask(page: Page, title: string, skill: string) {
  const input = page.getByRole('textbox', { name: 'Nueva tarea' });
  await input.fill(title);
  await page.getByRole('combobox', { name: 'Habilidad' }).selectOption(skill);
  await input.press('Enter');
  await expect(page.getByRole('listitem').filter({ hasText: title })).toContainText(skill);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/habilidades');
  await create(page, 'Inglés', '2');
});

test('completar una tarea vinculada anota la práctica, y deshacer la quita', async ({ page }) => {
  await go(page, 'Hoy');
  await addTask(page, 'Leer un artículo', 'Inglés');
  const check = page.getByRole('checkbox', { name: 'Completar: Leer un artículo' });
  await check.click();
  await expect(page.getByText('Hecha. Inglés: 1 de 2 días esta semana')).toBeVisible();
  await go(page, 'Habilidades');
  await expect(week(page, 'Inglés: 1 de 2 días esta semana')).toBeVisible();
  await expect(page.getByText('Practicaste hoy')).toBeVisible();

  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(week(page, 'Inglés: 0 de 2 días esta semana')).toBeVisible();
  await page.reload();
  await expect(week(page, 'Inglés: 0 de 2 días esta semana')).toBeVisible();
});

test('anota a mano, y se puede quitar desde el detalle', async ({ page }) => {
  await page.getByRole('button', { name: 'Practiqué hoy: Inglés' }).click();
  await expect(page.getByText('Anotado. Inglés: 1 de 2 días esta semana')).toBeVisible();
  await page.getByRole('link', { name: 'Inglés' }).click();
  await page.getByRole('radio', { name: '1' }).locator('..').click();
  await expect(week(page, 'Inglés: meta cumplida, 1 día esta semana')).toBeVisible();
  await page.getByRole('button', { name: 'Quitar lo que anoté hoy' }).click();
  await page.reload();
  await expect(week(page, 'Inglés: 0 de 1 día esta semana')).toBeVisible();
});

test('cambia la habilidad desde el panel de la tarea', async ({ page }) => {
  await page.getByRole('button', { name: 'Nueva habilidad' }).click();
  await create(page, 'Guitarra', '3');
  await go(page, 'Hoy');
  await addTask(page, 'Practicar escalas', 'Inglés');
  await page.getByRole('listitem').filter({ hasText: 'Practicar escalas' }).getByRole('button').click();
  await page.getByRole('dialog').getByLabel('Habilidad').selectOption('Guitarra');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listitem').filter({ hasText: 'Practicar escalas' })).toContainText('Guitarra');
  await go(page, 'Habilidades');
  await page.getByRole('link', { name: 'Guitarra' }).click();
  await expect(page.getByRole('region', { name: 'Tareas pendientes' })).toContainText('Practicar escalas');
});

test('renombra, pausa, reactiva y elimina sin borrar las tareas', async ({ page }) => {
  await go(page, 'Hoy');
  await addTask(page, 'Ver una charla', 'Inglés');
  await go(page, 'Habilidades');
  await page.getByRole('link', { name: 'Inglés' }).click();
  await page.getByLabel('Nombre').fill('Inglés oral');
  await page.getByLabel('Nombre').press('Enter');
  await expect(page.getByRole('heading', { name: 'Inglés oral', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Pausar' }).click();
  await page.getByRole('link', { name: 'Todas las habilidades' }).click();
  await page.getByRole('region', { name: 'En pausa' }).getByRole('link', { name: 'Inglés oral' }).click();
  await page.getByRole('button', { name: 'Volver a practicar' }).click();
  await page.getByRole('button', { name: 'Marcar como lograda' }).click();
  await expect(page.getByText('Lograda', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Eliminar habilidad' }).click();
  await page.getByRole('button', { name: 'Sí, eliminar' }).click();
  await expect(page.getByText('Elige algo que quieras practicar')).toBeVisible();
  await go(page, 'Hoy');
  await expect(page.getByRole('checkbox', { name: 'Completar: Ver una charla' })).toBeVisible();
});

test('muestra las semanas anteriores', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-05T10:00:00-05:00') });
  await page.evaluate(() => {
    const id = '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d';
    const practices = ['2027-02-15', '2027-02-17', '2027-02-24'].map((date) => ({ skillId: id, taskId: null, date }));
    const skills = [{ id, name: 'Inglés', target: 2, status: 'active', createdAt: '2027-02-10T15:00:00.000Z' }];
    localStorage.setItem('gestor-tareas', JSON.stringify({ version: 2, tasks: [], skills, practices }));
  });
  await page.reload();
  await page.getByRole('link', { name: 'Inglés' }).click();
  await expect(page.getByText('Cumpliste 1 de 2 semanas.')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Semanas anteriores' }).getByRole('listitem').first()).toContainText('2 días, meta cumplida');
});

test('las tareas guardadas antes de las habilidades siguen ahí', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('gestor-tareas', JSON.stringify({ version: 1, tasks: [{
    id: '3f0e8c1a-9b1d-4c53-8a53-0d6f3a1c2b4d', title: 'Tarea vieja', notes: '', due: null, createdAt: '2026-12-01T15:00:00.000Z', completedAt: null, postponed: 0,
  }] })));
  await page.goto('/tareas');
  await expect(page.getByRole('checkbox', { name: 'Completar: Tarea vieja' })).toBeVisible();
});

test('una dirección de una habilidad que no existe lo explica', async ({ page }) => {
  await page.goto('/habilidades?id=otra');
  await expect(page.getByRole('heading', { name: 'Esta habilidad ya no existe' })).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`habilidades sin fallas automáticas de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const review = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    };
    await page.getByRole('button', { name: 'Nueva habilidad' }).click();
    await review();
    await page.getByRole('button', { name: 'Practiqué hoy: Inglés' }).click();
    await page.getByRole('link', { name: 'Inglés' }).click();
    await page.getByRole('button', { name: 'Eliminar habilidad' }).click();
    await review();
    await go(page, 'Hoy');
    await addTask(page, 'Leer', 'Inglés');
    await page.getByRole('textbox', { name: 'Nueva tarea' }).fill('Otra');
    await review();
    await page.getByRole('listitem').filter({ hasText: 'Leer' }).getByRole('button').click();
    await review();
  });
}
