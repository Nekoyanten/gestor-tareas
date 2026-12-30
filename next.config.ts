import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Genera archivos estáticos: la aplicación funciona completa en el navegador.
  output: 'export',
  trailingSlash: true,
  // En GitHub Pages la aplicación vive en /gestor-tareas. El flujo de publicación define esta variable.
  basePath: process.env.BASE_PATH || undefined,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' },
    },
  },
};

export default nextConfig;
