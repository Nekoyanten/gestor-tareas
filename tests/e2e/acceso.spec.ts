import { expect, test } from '@playwright/test';
import { add, check, enterCode, newEmail, requestAccess, signIn } from './helpers';

test('sin sesión, cualquier pantalla lleva a entrar', async ({ page }) => {
  for (const path of ['/', '/hoy', '/tareas']) {
    await page.goto(path);
    await expect(page).toHaveURL('/entrar');
  }
});

test('un correo mal escrito se explica', async ({ page }) => {
  await page.goto('/entrar');
  await page.getByLabel('Correo').fill('ana@');
  await page.getByRole('button', { name: 'Enviar correo' }).click();
  await expect(page.getByText('Escribe un correo válido')).toBeVisible();
});

test('entra con código; uno equivocado no sirve', async ({ page }) => {
  const { code } = await requestAccess(page, newEmail());
  await page.getByLabel(/código/).fill(code === '000000' ? '111111' : '000000');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('El código no es correcto o ya venció.')).toBeVisible();
  await enterCode(page, code);
});

test('entra con el enlace del correo, la segunda vez también, y sale', async ({ page }) => {
  const email = newEmail();
  for (let visit = 0; visit < 2; visit++) {
    const { link } = await requestAccess(page, email);
    await page.goto(link);
    await expect(page).toHaveURL('/hoy');
    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL('/entrar');
  }
  await page.goto('/hoy');
  await expect(page).toHaveURL('/entrar');
});

test('un enlace que no sirve lo explica', async ({ page }) => {
  await page.goto('/auth/confirmar?code=inventado');
  await expect(page.getByText('El enlace venció o se abrió en otro navegador.')).toBeVisible();
});

test('cada persona ve solo sus tareas', async ({ page, browser }) => {
  await signIn(page);
  await add(page, 'Tarea privada');
  const other = await (await browser.newContext()).newPage();
  await signIn(other);
  await expect(other.getByText('Nada para hoy.')).toBeVisible();
  await expect(check(other, 'Tarea privada')).toHaveCount(0);
});
