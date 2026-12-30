import type { ComponentProps } from 'react';

/** Opción corta de un grupo, como «Hoy» o «3». El botón real queda oculto dentro de la etiqueta. */
export function ChipRadio({ children, ...props }: ComponentProps<'input'>) {
  return (
    <label className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-line px-3.5 text-sm text-soft transition-colors hover:text-ink has-checked:border-accent has-checked:bg-accent has-checked:font-semibold has-checked:text-on-accent has-focus-visible:outline-2 has-focus-visible:outline-accent">
      <input {...props} type="radio" className="sr-only" />
      {children}
    </label>
  );
}
