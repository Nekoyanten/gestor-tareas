import { readFile } from 'node:fs/promises';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const input = (page: Page) => page.getByRole('textbox', { name: 'Nueva tarea' });
const check = (page: Page, title: string) => page.getByRole('checkbox', { name: `Completar: ${title}` });
const row = (page: Page, title: string) => page.getByRole('listitem').filter({ hasText: title });
const panel = (page: Page) => page.getByRole('dialog', { name: 'Editar tarea' });
const open = (page: Page, title: string) => row(page, title).getByRole('button').click();
// El botón de opción está oculto dentro de su etiqueta, que es lo que se toca.
const when = (page: Page, name: string) => page.getByRole('radio', { name }).locator('..').click();

async function add(page: Page, title: string) {
  await input(page).fill(title);
  await input(page).press('Enter');
  await expect(check(page, title)).toBeVisible();
}
const fillStorage = (page: Page) =>
  page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Sin espacio', 'QuotaExceededError'); }; });

test.beforeEach(({ page }) => page.goto('/'));

test('anota, completa, deshace y todo sigue al recargar', async ({ page }) => {
  await expect(page.getByText('Nada para hoy.')).toBeVisible();
  await expect(input(page)).toBeFocused();
  await add(page, 'Pagar la luz');
  await check(page, 'Pagar la luz').click();
  await expect(page.getByText('Terminaste lo de hoy.')).toBeVisible();
  await page.reload();
  await expect(check(page, 'Pagar la luz')).toBeChecked();

  await check(page, 'Pagar la luz').click();
  await check(page, 'Pagar la luz').click();
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await page.reload();
  await expect(check(page, 'Pagar la luz')).not.toBeChecked();
});

test('reparte las tareas por fecha', async ({ page }) => {
  await input(page).fill('Llamar al banco');
  await when(page, 'Mañana');
  await page.getByRole('button', { name: 'Agregar' }).click();
  await expect(page.getByText('Guardada para mañana')).toBeVisible();
  await expect(check(page, 'Llamar al banco')).toHaveCount(0);

  await page.getByRole('link', { name: 'Tareas' }).click();
  await expect(page.getByRole('region', { name: 'Próximas' }).getByRole('button', { name: /Llamar al banco.*mañana/ })).toBeVisible();
  await add(page, 'Aprender a tejer');
  await expect(page.getByRole('region', { name: 'Sin fecha' }).getByRole('button', { name: 'Aprender a tejer' })).toBeVisible();
  await input(page).fill('Enviar factura');
  await when(page, 'Otra fecha');
  await page.getByLabel('Fecha', { exact: true }).fill('2020-01-31');
  await page.getByRole('button', { name: 'Agregar' }).click();
  await expect(page.getByRole('region', { name: 'Vencidas' }).getByRole('button', { name: /Enviar factura.*2020/ })).toBeVisible();

  await check(page, 'Aprender a tejer').click();
  await expect(check(page, 'Aprender a tejer')).toHaveCount(0);
  await page.getByRole('link', { name: 'Hechas' }).click();
  await expect(check(page, 'Aprender a tejer')).toBeChecked();
});

test('edita en el panel y elimina después de confirmar', async ({ page }) => {
  await add(page, 'Comprar pan');
  await open(page, 'Comprar pan');
  await panel(page).getByLabel('Título').fill('Comprar pan integral');
  await panel(page).getByLabel('Notas').fill('En la esquina');
  await page.keyboard.press('Escape'); // cerrar sin salir del campo también guarda
  await page.reload();
  await open(page, 'Comprar pan integral');
  await expect(panel(page).getByLabel('Notas')).toHaveValue('En la esquina');
  await panel(page).getByLabel('Título').fill('  ');
  await panel(page).getByLabel('Notas').click();
  await expect(panel(page).getByLabel('Título')).toHaveValue('Comprar pan integral');

  await panel(page).getByRole('button', { name: 'Mañana' }).click();
  await panel(page).getByRole('button', { name: 'Cerrar' }).click();
  await expect(check(page, 'Comprar pan integral')).toHaveCount(0);

  await page.getByRole('link', { name: 'Tareas' }).click();
  await open(page, 'Comprar pan integral');
  await panel(page).getByRole('button', { name: 'Eliminar tarea' }).click();
  await panel(page).getByRole('button', { name: 'Cancelar' }).click();
  await panel(page).getByRole('button', { name: 'Eliminar tarea' }).click();
  await panel(page).getByRole('button', { name: 'Sí, eliminar' }).click();
  await page.reload();
  await expect(page.getByText('No tienes tareas pendientes.')).toBeVisible();
});

test('si el navegador no puede guardar, lo dice y no se pierde lo escrito', async ({ page }) => {
  await add(page, 'Regar plantas');
  await fillStorage(page);
  await input(page).fill('Renovar pasaporte');
  await input(page).press('Enter');
  await expect(page.getByText('No pudimos guardar en este navegador.')).toBeVisible();
  await expect(input(page)).toHaveValue('Renovar pasaporte');
  await check(page, 'Regar plantas').click();
  await expect(check(page, 'Regar plantas')).not.toBeChecked();
  await open(page, 'Regar plantas');
  await panel(page).getByLabel('Notas').fill('Balcón');
  await panel(page).getByLabel('Notas').blur();
  await expect(panel(page).getByRole('alert')).toContainText('No pudimos guardar');
});

test('dos pestañas muestran lo mismo', async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto('/');
  await add(page, 'Desde la primera');
  await expect(check(other, 'Desde la primera')).toBeVisible();
  await add(other, 'Desde la segunda');
  await expect(row(page, 'Desde la segunda')).toBeVisible();
});

test('descarga una copia, borra todo y la restaura', async ({ page }) => {
  await add(page, 'Tarea importante');
  await page.getByRole('link', { name: 'Datos' }).click();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar copia' }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^gestor-tareas-\d{4}-\d\d-\d\d\.json$/);
  const buffer = await readFile(await download.path());

  await page.getByRole('button', { name: 'Borrar todo' }).click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByText('Tienes 1 tarea.')).toBeVisible();
  await page.getByRole('button', { name: 'Borrar todo' }).click();
  await page.getByRole('button', { name: 'Sí, borrar todo' }).click();
  await expect(page.getByText('Tienes 0 tareas.')).toBeVisible();

  const file = page.locator('input[type=file]');
  await file.setInputFiles({ name: 'foto.json', mimeType: 'application/json', buffer: Buffer.from('no soy una copia') });
  await expect(page.getByText('Ese archivo no es una copia')).toBeVisible();
  await file.setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer });
  await page.getByRole('link', { name: 'Hoy' }).click();
  await expect(check(page, 'Tarea importante')).toBeVisible();

  await page.getByRole('link', { name: 'Datos' }).click();
  await file.setInputFiles({ name: 'copia.json', mimeType: 'application/json', buffer });
  await expect(page.getByText('Reemplazará lo que hay ahora (1 tarea).')).toBeVisible();
});

test('unos datos dañados se explican y no se borran solos', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('gestor-tareas', '{roto'));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'No pudimos leer tus datos' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('gestor-tareas'))).toBe('{roto');
  await page.getByRole('button', { name: 'Borrar y empezar de nuevo' }).click();
  await expect(page.getByText('Nada para hoy.')).toBeVisible();
});

test('a medianoche la lista pasa al día nuevo', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-03-05T23:58:00-05:00') });
  await page.goto('/');
  await add(page, 'Leer');
  await expect(page.getByText('viernes, 5 de marzo')).toBeVisible();
  await page.clock.fastForward('03:00');
  await expect(page.getByText('sábado, 6 de marzo')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Vencidas' }).getByText('ayer')).toBeVisible();
});

test('se puede usar solo con teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'En el celular no hay teclado físico');
  await add(page, 'Una');
  await page.getByRole('heading', { name: 'Hoy', level: 1 }).click();
  await page.keyboard.press('n');
  await expect(input(page)).toBeFocused();
  await expect(input(page)).toHaveValue('');
  await page.keyboard.press('Tab');
  await expect(check(page, 'Una')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(panel(page).getByLabel('Título')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(row(page, 'Una').getByRole('button')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Space');
  await expect(check(page, 'Una')).toBeChecked();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`sin fallas automáticas de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const review = async () => {
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    };
    await add(page, 'Revisar contrato');
    await input(page).fill('Otra');
    await review();
    await open(page, 'Revisar contrato');
    await review();
    await page.keyboard.press('Escape');
    await page.goto('/tareas');
    await expect(check(page, 'Revisar contrato')).toBeVisible();
    await review();
    await page.goto('/datos');
    await page.getByRole('button', { name: 'Borrar todo' }).click();
    await review();
  });
}
