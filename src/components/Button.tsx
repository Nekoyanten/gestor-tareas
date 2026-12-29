import type { ComponentProps } from 'react';

const styles = {
  primary: 'bg-accent text-on-accent font-semibold',
  quiet: 'text-soft hover:text-ink',
  outline: 'border border-control',
  danger: 'border border-danger text-danger font-semibold',
};

export function Button({ variant = 'primary', className = '', ...props }: ComponentProps<'button'> & { variant?: keyof typeof styles }) {
  return <button type="button" {...props} className={`inline-flex min-h-11 items-center justify-center rounded-lg px-4 disabled:opacity-60 ${styles[variant]} ${className}`} />;
}
