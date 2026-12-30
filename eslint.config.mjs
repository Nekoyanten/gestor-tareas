import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Capas: app → features → (components, infra) → domain. Cada capa solo mira hacia adentro.
  ...[
    { files: ['src/domain/**'], deny: ['@/infra/*', '@/features/*', '@/components/*', '@/app/*', 'react', 'react-dom', 'next', 'next/*', 'sonner'],
      message: 'El dominio son reglas puras: no conoce React, el navegador ni el guardado.' },
    { files: ['src/infra/**'], deny: ['@/features/*', '@/components/*', '@/app/*'],
      message: 'El guardado no depende de las pantallas.' },
    { files: ['src/components/**'], deny: ['@/features/*', '@/infra/*', '@/app/*'],
      message: 'Los componentes compartidos solo dibujan: reciben datos y avisan con funciones.' },
    { files: ['src/features/**'], deny: ['@/app/*'],
      message: 'Las funciones no dependen de las rutas.' },
  ].map(({ files, deny, message }) => ({
    files,
    rules: { 'no-restricted-imports': ['error', { patterns: [{ group: deny, message }] }] },
  })),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
