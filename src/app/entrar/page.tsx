import type { Metadata } from 'next';
import { Suspense } from 'react';
import { SignInForm } from '@/features/auth/SignInForm';

export const metadata: Metadata = { title: 'Entrar' };

async function Form({ searchParams }: Pick<PageProps<'/entrar'>, 'searchParams'>) {
  const { error } = await searchParams;
  return <SignInForm initialError={error ? 'El enlace venció o se abrió en otro navegador. Pide uno nuevo.' : undefined} />;
}

export default function SignInPage({ searchParams }: PageProps<'/entrar'>) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6 py-12">
      <Suspense fallback={<div className="h-80" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
