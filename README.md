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

Capas que solo miran hacia adentro. ESLint rechaza una importación en la dirección equivocada: el dominio no puede importar React, ni el guardado una pantalla.

```
src/app/              rutas: solo arman la pantalla con lo de features
src/features/         pantallas por función
  tasks/              lista, panel, campo rápido y useTaskActions (los casos de uso)
  datos/              copia de seguridad
src/components/ui/    piezas visuales compartidas: botón, ícono, esqueleto
src/infra/            guardado en el navegador, copia y reloj
src/domain/           entidades y reglas puras: tareas, fechas, progreso, recordatorios, ideas
tests/                unitarios (dominio y guardado) y recorridos en navegador
```

El porqué de cada capa está en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Diseño

Minimalista, pero no vacío: fondo salvia, tarjetas blancas por sección y un verde bosque con toques lima para marcar el avance. En «Hoy», un anillo muestra cuánto va hecho. Las fechas vencidas se ven en ámbar, sin alarmar. Funciona en tema claro y oscuro y pasa las revisiones automáticas de accesibilidad en los dos.
