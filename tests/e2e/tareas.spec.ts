import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { add, check, enterCode, input, isAction, requestAccess, row, saved, signIn } from './helpers';

const panel = (page: Page) => page.getByRole('dialog', { name: 'Editar tarea' });
const open = (page: Page, title: string) => row(page, title).getByRole('button').click();
// El botón de opción está oculto dentro de su etiqueta, que es lo que se toca.
const when = (page: Page, name: string) => page.getByRole('radio', { name }).locator('..').click();

test('anota, completa, deshace y todo sigue al recargar', async ({ page }) => {
  await signIn(page);
  await expect(input(page)).toBeFocused();
  await add(page, 'Pagar la luz');

  await saved(page, () => check(page, 'Pagar la luz').click());
  await expect(page.getByText('Terminaste lo de hoy.')).toBeVisible();
  await page.reload();
  await expect(check(page, 'Pagar la luz')).toBeChecked();

  await saved(page, () => check(page, 'Pagar la luz').click());
  await saved(page, () => check(page, 'Pagar la luz').click());
  await saved(page, () => page.getByRole('button', { name: 'Deshacer' }).click());
  await expect(check(page, 'Pagar la luz')).not.toBeChecked();
  await page.reload();
  await expect(check(page, 'Pagar la luz')).not.toBeChecked();
});

test('completar se ve de inmediato aunque el servidor tarde', async ({ page }) => {
  await signIn(page);
  await add(page, 'Leer');
  await page.route('**/*', async (route) => {
    if (isAction(route.request())) await new Promise((r) => setTimeout(r, 2000));
    await route.continue();
  });
  await check(page, 'Leer').click();
  await expect(check(page, 'Leer')).toBeChecked({ timeout: 500 });
});

test('reparte las tareas por fecha', async ({ page }) => {
  await signIn(page);
  await input(page).fill('Llamar al banco');
  await when(page, 'Mañana');
  await saved(page, () => page.getByRole('button', { name: 'Agregar' }).click());
  await expect(page.getByText('Guardada para mañana')).toBeVisible();
  await expect(check(page, 'Llamar al banco')).toHaveCount(0);

  await page.getByRole('link', { name: 'Tareas' }).click();
  await expect(page.getByRole('region', { name: 'Próximas' }).getByRole('button', { name: /Llamar al banco.*mañana/ })).toBeVisible();
  await add(page, 'Aprender a tejer');
  await expect(page.getByRole('region', { name: 'Sin fecha' }).getByRole('button', { name: 'Aprender a tejer' })).toBeVisible();

  await input(page).fill('Enviar factura');
  await when(page, 'Otra fecha');
  await page.getByLabel('Fecha', { exact: true }).fill('2020-01-31');
  await saved(page, () => page.getByRole('button', { name: 'Agregar' }).click());
  await expect(page.getByRole('region', { name: 'Vencidas' }).getByRole('button', { name: /Enviar factura.*2020/ })).toBeVisible();

  await saved(page, () => check(page, 'Aprender a tejer').click());
  await expect(check(page, 'Aprender a tejer')).toHaveCount(0);
  await page.getByRole('link', { name: 'Hechas' }).click();
  await expect(check(page, 'Aprender a tejer')).toBeChecked();
});

test('edita en el panel y elimina después de confirmar', async ({ page }) => {
  await signIn(page);
  await add(page, 'Comprar pan');
  await open(page, 'Comprar pan');
  await panel(page).getByLabel('Título').fill('Comprar pan integral');
  await saved(page, () => panel(page).getByLabel('Notas').fill('En la esquina'));
  // Cerrar con Esc sin salir del campo también guarda.
  await saved(page, () => page.keyboard.press('Escape'));
  await page.reload();
  await open(page, 'Comprar pan integral');
  await expect(panel(page).getByLabel('Notas')).toHaveValue('En la esquina');

  await saved(page, () => panel(page).getByRole('button', { name: 'Mañana' }).click());
  await panel(page).getByRole('button', { name: 'Cerrar' }).click();
  await expect(check(page, 'Comprar pan integral')).toHaveCount(0);

  await page.getByRole('link', { name: 'Tareas' }).click();
  await open(page, 'Comprar pan integral');
  await panel(page).getByRole('button', { name: 'Eliminar tarea' }).click();
  await panel(page).getByRole('button', { name: 'Cancelar' }).click();
  await panel(page).getByRole('button', { name: 'Eliminar tarea' }).click();
  await saved(page, () => panel(page).getByRole('button', { name: 'Sí, eliminar' }).click());
  await expect(page.getByText('No tienes tareas pendientes.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('No tienes tareas pendientes.')).toBeVisible();
});

test('si falla al crear, el texto vuelve y reintentar no duplica', async ({ page }) => {
  await signIn(page);
  // El servidor guarda, pero la respuesta se pierde en el camino.
  let lose = true;
  await page.route('**/*', async (route) => {
    if (!lose || !isAction(route.request())) return route.continue();
    lose = false;
    await route.fetch();
    await route.abort();
  });
  await input(page).fill('Renovar pasaporte');
  await input(page).press('Enter');
  await expect(page.getByText('No pudimos guardar.')).toBeVisible();
  await expect(input(page)).toHaveValue('Renovar pasaporte');

  await saved(page, () => input(page).press('Enter'));
  await page.reload();
  await expect(check(page, 'Renovar pasaporte')).toHaveCount(1);
});

test('si falla al completar, vuelve a como estaba y permite reintentar', async ({ page }) => {
  await signIn(page);
  await add(page, 'Regar plantas');
  let down = true;
  await page.route('**/*', (route) => (down && isAction(route.request()) ? route.abort() : route.continue()));
  await check(page, 'Regar plantas').click();
  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible();
  await expect(check(page, 'Regar plantas')).not.toBeChecked();
  down = false;
  await saved(page, () => page.getByRole('button', { name: 'Reintentar' }).click());
  await page.reload();
  await expect(check(page, 'Regar plantas')).toBeChecked();
});

test('si falla al editar, lo dice en el panel, y también si ya se cerró', async ({ page }) => {
  await signIn(page);
  await add(page, 'Cita médica');
  let down = true;
  await page.route('**/*', (route) => (down && isAction(route.request()) ? route.abort() : route.continue()));
  await open(page, 'Cita médica');
  await panel(page).getByLabel('Título').fill('Cita odontológica');
  await panel(page).getByLabel('Título').blur();
  await expect(panel(page).getByRole('alert')).toContainText('No pudimos guardar.');
  await panel(page).getByRole('button', { name: 'Cerrar' }).click();
  await expect(page.getByRole('button', { name: 'Reintentar' })).toBeVisible();
  down = false;
  await saved(page, () => page.getByRole('button', { name: 'Reintentar' }).click());
  await page.reload();
  await expect(check(page, 'Cita odontológica')).toBeVisible();
});

test('si la sesión terminó, lo escrito espera a que la persona vuelva a entrar', async ({ page, context }) => {
  const email = await signIn(page);
  await context.clearCookies();
  await input(page).fill('No me pierdas');
  await input(page).press('Enter');
  await expect(page).toHaveURL('/entrar');
  const { code } = await requestAccess(page, email);
  await enterCode(page, code);
  await expect(input(page)).toHaveValue('No me pierdas');
});

test('avisa cuando no hay conexión', async ({ page, context }) => {
  await signIn(page);
  await context.setOffline(true);
  await expect(page.getByText('Sin conexión.')).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText('Sin conexión.')).toHaveCount(0);
});

test('se puede usar solo con teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'En el celular no hay teclado físico');
  await signIn(page);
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
  await saved(page, () => page.keyboard.press('Space'));
  await expect(check(page, 'Una')).toBeChecked();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`sin fallas automáticas de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    const review = async () => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto('/entrar');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await review();
    await signIn(page);
    await add(page, 'Revisar contrato');
    await input(page).fill('Otra');
    await review();
    await open(page, 'Revisar contrato');
    await review();
    await page.keyboard.press('Escape');
    await input(page).fill('');
    await saved(page, () => check(page, 'Revisar contrato').click());
    await page.goto('/tareas?ver=hechas');
    await expect(check(page, 'Revisar contrato')).toBeVisible();
    await review();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
