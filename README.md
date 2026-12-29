# Gestor de tareas

Aplicación web para anotar tareas, completarlas y, más adelante, practicar habilidades con constancia. Funciona en celular y escritorio, en tema claro y oscuro.

![Pantalla Hoy](docs/capturas/hoy.png)

| Editar una tarea | Celular, tema oscuro |
|---|---|
| ![Panel de edición](docs/capturas/panel.png) | <img src="docs/capturas/celular.png" alt="Lista de tareas en un celular" width="260"> |

## Qué hace hoy

- Entrar con el correo, sin contraseña.
- Anotar una tarea con Enter y elegir para cuándo.
- Ver lo vencido y lo de hoy; en «Tareas», todo lo pendiente por fecha y lo hecho en 14 días.
- Completar con un toque y deshacer. El cambio se ve antes de que responda el servidor.
- Si algo falla, la lista vuelve a como estaba, ofrece reintentar y no se pierde lo escrito.
- Usarla solo con teclado: `N` lleva a la nueva tarea.

**En construcción:** habilidades, progreso, grupos, recordatorios e ideas. La base de datos y las reglas de cálculo ya existen y están probadas; falta su interfaz. El plan está en la [especificación](docs/ESPECIFICACION.md).

## Tecnología

Next.js 16, React 19, TypeScript, Tailwind CSS 4 y Supabase (Postgres y acceso). Tests con Vitest, PGlite y Playwright.

Decisiones principales:

- **Los permisos están en la base de datos** (RLS). Aunque la interfaz tenga un error, nadie ve tareas ajenas.
- **Completar es una sola operación** en Postgres, y repetirla no cambia nada.
- **Crear es seguro de reintentar:** el navegador genera el identificador, así que un reenvío no duplica la tarea.

## Ejecutar con Supabase en la nube

Necesitas [Node.js 22](https://nodejs.org) o superior y una cuenta gratuita en [Supabase](https://supabase.com).

1. En Supabase crea un **proyecto nuevo**, solo para esta aplicación.
2. Abre **SQL Editor**, pega todo el contenido de `supabase/migrations/0001_inicial.sql` y ejecútalo una vez.
3. Copia el archivo de ejemplo y complétalo con la dirección y la clave *publishable* del proyecto:

   ```bash
   cp .env.example .env.local
   ```

4. Instala y abre:

   ```bash
   npm install
   npm run dev
   ```

5. Entra a http://localhost:3000 y escribe **el correo de tu cuenta de Supabase**. Abre el enlace en el mismo navegador.

El correo incluido en Supabase es solo para pruebas: envía muy pocos mensajes por hora y únicamente a miembros del proyecto. Para abrir la aplicación a otras personas, configura un servicio propio en **Authentication > SMTP** y pon la dirección pública en **Authentication > URL Configuration**. Con servicio propio también puedes usar la plantilla `supabase/templates/acceso.html`, que incluye un código.

## Ejecutar todo en tu equipo

Con [Docker](https://www.docker.com) abierto no necesitas cuenta:

```bash
npm install
npm run db:start
npm run db:env
npm run dev
```

Los correos no salen a internet: se leen en http://localhost:54324.

## Tests

| Comando | Qué revisa |
|---|---|
| `npm test` | Reglas, validaciones, esquema y permisos. No necesita Docker |
| `npm run e2e` | Recorridos en navegador, en escritorio y celular. Necesita el Supabase local y, la primera vez, `npx playwright install chromium` |
| `npm run typecheck` y `npm run lint` | Tipos y estilo |

Todos se ejecutan en GitHub con cada cambio.

## Organización

```
src/app/         rutas y pantallas
src/features/    tareas y acceso: consultas, acciones y componentes
src/domain/      reglas de fechas, progreso, recordatorios e ideas
src/lib/         conexión con Supabase, sesión y errores
supabase/        esquema de la base de datos
tests/           unitarios, integración y recorridos
```
