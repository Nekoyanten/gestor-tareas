export type ErrorCode = 'invalid' | 'not_found' | 'unauthenticated' | 'unavailable';
export type Failure = { ok: false; code: ErrorCode; message: string };
export type Result<T = void> = { ok: true; data: T } | Failure;

const messages: Record<ErrorCode, string> = {
  invalid: 'Revisa los datos e intenta de nuevo.',
  not_found: 'No encontramos esto, o ya no tienes acceso.',
  unauthenticated: 'Tu sesión terminó. Vuelve a entrar.',
  unavailable: 'No pudimos guardar. Revisa tu conexión.',
};

export const fail = (code: ErrorCode, message = messages[code]): Failure => ({ ok: false, code, message });
