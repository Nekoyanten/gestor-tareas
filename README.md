# Gestor de tareas

Aplicación web para anotar tareas, completarlas y, más adelante, practicar habilidades con constancia. Se abre y se usa: sin cuenta, en celular y escritorio, en tema claro y oscuro.

**[Abrir la aplicación](https://nekoyanten.github.io/gestor-tareas/)**

![Pantalla Hoy](docs/capturas/hoy.png)

| Editar una tarea | Celular, tema oscuro |
|---|---|
| ![Panel de edición](docs/capturas/panel.png) | <img src="docs/capturas/celular.png" alt="Lista de tareas en un celular" width="260"> |

## Qué hace hoy

- Anotar una tarea con Enter y elegir para cuándo.
- Ver lo vencido y lo de hoy; en «Tareas», todo lo pendiente por fecha y lo hecho en 14 días.
- Completar con un toque y deshacer.
- Descargar una copia de los datos y restaurarla en otro equipo.
- Usarla solo con teclado: `N` lleva a la nueva tarea.

**En construcción:** habilidades, progreso, recordatorios e ideas. Sus reglas de cálculo ya existen en `src/domain` y están probadas; falta la interfaz. El plan está en la [especificación](docs/ESPECIFICACION.md).

## Dónde quedan los datos

Solo en el navegador de quien la usa (`localStorage`). Nadie más los ve, pero no aparecen en otro equipo y se pierden si se borran los datos del navegador. Para eso está la copia de seguridad en «Datos».

La primera versión usaba una base de datos en la nube. Se reemplazó para que cualquiera pueda usarla sin cuenta ni configuración, y para no depender de los límites de un servicio externo.

## Tecnología

Next.js 16 exportado como sitio estático, React 19, TypeScript, Tailwind CSS 4 y Zod. Tests con Vitest y Playwright.

- **Las reglas son funciones puras**, separadas de React, y se prueban sin navegador.
- **Lo guardado se valida al leerlo.** Si está dañado no se sobrescribe: se ofrece descargarlo.
- **Un fallo al guardar no pierde lo escrito.**
- **Dos pestañas abiertas** muestran siempre lo mismo.

## Ejecutar

Necesitas [Node.js 22](https://nodejs.org) o superior. No hay nada que configurar.

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

| Comando | Qué revisa |
|---|---|
| `npm test` | Reglas y guardado |
| `npm run e2e` | Recorridos en navegador, en escritorio y celular. La primera vez, `npx playwright install chromium` |
| `npm run typecheck` y `npm run lint` | Tipos y estilo |

Cada cambio en `main` pasa por todo lo anterior y, si está en verde, se publica en GitHub Pages.

## Organización

```
src/app/         pantallas
src/features/    tareas y copia de seguridad
src/domain/      reglas de fechas, progreso, recordatorios e ideas
src/lib/         guardado en el navegador
tests/           unitarios y recorridos
```
