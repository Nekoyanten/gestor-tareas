import type { ComponentProps } from 'react';

const styles = {
  primary: 'min-h-11 rounded-xl bg-accent text-on-accent font-semibold shadow-card hover:opacity-90',
  quiet: 'min-h-11 rounded-xl text-soft hover:text-ink',
  quietDanger: 'min-h-11 rounded-xl text-danger hover:opacity-80',
  outline: 'min-h-11 rounded-xl border border-control bg-surface hover:border-ink',
  danger: 'min-h-11 rounded-xl border border-danger text-danger font-semibold',
  /** Opción corta dentro de un formulario, como «Hoy» o «Mañana». */
  chip: 'min-h-10 rounded-full border border-control bg-surface text-sm hover:border-ink',
};

export function Button({ variant = 'primary', className = '', ...props }: ComponentProps<'button'> & { variant?: keyof typeof styles }) {
  return <button type="button" {...props} className={`inline-flex items-center justify-center px-4 transition disabled:opacity-60 ${styles[variant]} ${className}`} />;
}
