import { randomUUID } from 'node:crypto';
import { expect, type Page } from '@playwright/test';

const MAIL = 'http://127.0.0.1:54324/api/v1';

export const newEmail = () => `${randomUUID()}@prueba.test`;

/** Espera el correo más reciente en el buzón local de Supabase. */
export async function readEmail(page: Page, email: string): Promise<{ code: string; link: string }> {
  let id = '';
  await expect.poll(async () => {
    const response = await page.request.get(`${MAIL}/search`, { params: { query: `to:${email}` } });
    id = (await response.json()).messages[0]?.ID ?? '';
    return id;
  }).not.toBe('');
  const { HTML } = await (await page.request.get(`${MAIL}/message/${id}`)).json();
  await page.request.delete(`${MAIL}/messages`, { data: { IDs: [id] } });
  return { code: HTML.match(/<strong>(\d+)<\/strong>/)[1], link: HTML.match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&') };
}

export async function requestAccess(page: Page, email: string) {
  await page.goto('/entrar');
  await page.getByLabel('Correo').fill(email);
  await page.getByRole('button', { name: 'Enviar correo' }).click();
  await expect(page.getByRole('heading', { name: 'Revisa tu correo' })).toBeVisible();
  return readEmail(page, email);
}

export async function enterCode(page: Page, code: string) {
  await page.getByLabel(/código/).fill(code);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Hoy', level: 1 })).toBeVisible();
  await expect(input(page)).toBeVisible();
}

export async function signIn(page: Page, email = newEmail()) {
  const { code } = await requestAccess(page, email);
  await enterCode(page, code);
  return email;
}

export const input = (page: Page) => page.getByRole('textbox', { name: 'Nueva tarea' });
export const check = (page: Page, title: string) => page.getByRole('checkbox', { name: `Completar: ${title}` });
export const row = (page: Page, title: string) => page.getByRole('listitem').filter({ hasText: title });

/** Escribe y guarda. Espera la respuesta del servidor para que recargar después sea seguro. */
export async function add(page: Page, title: string) {
  await input(page).fill(title);
  await saved(page, () => input(page).press('Enter'));
  await expect(check(page, title)).toBeVisible();
}

export async function saved(page: Page, action: () => Promise<unknown>) {
  const response = page.waitForResponse((r) => r.request().method() === 'POST' && Boolean(r.request().headers()['next-action']));
  await action();
  await (await response).finished();
}

export const isAction = (request: { method(): string; headers(): Record<string, string> }) =>
  request.method() === 'POST' && Boolean(request.headers()['next-action']);
