# Gestor de tareas

Aplicación web para anotar tareas, completarlas y practicar habilidades con constancia, con sugerencias según cómo se usa. Una tarea puede servir para practicar una habilidad: al completarla, la práctica se anota sola. Se abre y se usa: sin cuenta, en celular y escritorio, en tema claro y oscuro.

**[Abrir la aplicación](https://nekoyanten.github.io/gestor-tareas/)**

![Pantalla Hoy](docs/capturas/hoy.png)

| Editar una tarea | Celular, tema oscuro |
|---|---|
| ![Panel de edición](docs/capturas/panel.png) | <img src="docs/capturas/celular.png" alt="Lista de tareas en un celular" width="260"> |

| Habilidades | Progreso |
|---|---|
| ![Habilidades con su semana](docs/capturas/habilidades.png) | ![Resumen de la semana](docs/capturas/progreso.png) |

## Qué hace hoy

- Anotar una tarea con Enter y elegir para cuándo.
- Ver lo vencido y lo de hoy; en «Tareas», todo lo pendiente por fecha y lo hecho en 14 días.
- Completar con un toque y deshacer.
- Crear habilidades con una meta de días por semana, vincularles tareas o anotar «Practiqué hoy».
- Ver la semana de cada habilidad y cuántas de las últimas ocho cumplieron la meta.
- Ver en «Progreso» las tareas hechas día por día, comparadas con la semana pasada a la misma altura.
- Recibir en «Hoy» un aviso, como máximo uno al día, cuando a una habilidad le quedan los días justos para cumplir la meta.
- Recibir ideas según cómo se trabaja, y descartarlas.
- Descargar una copia de los datos y restaurarla en otro equipo.
- Usarla solo con teclado: `N` lleva a la nueva tarea.

El diseño, las reglas exactas y lo que queda para después están en la [especificación](docs/ESPECIFICACION.md).

## Ideas según el uso

Cuatro reglas miran los últimos 28 días. Cada una muestra el dato en que se basa y propone un paso:

| Idea | Cuándo aparece |
|---|---|
| **Sobrecarga** | Hoy hay cinco tareas o más, y al menos el doble de las que se suelen completar en un día |
| **Aplazada** | Una tarea se ha movido tres veces o más |
| **Ajustar la meta** | Cuatro semanas seguidas sin cumplirla, pero con algo de práctica |
| **Mejor momento** | La mitad o más de las tareas se completan en la misma franja del día |

Sin datos suficientes no se muestra ninguna. Una idea descartada no vuelve en 30 días.

## Recordatorios que no cansan

![Recordatorio en la pantalla Hoy](docs/capturas/recordatorio.png)

También son reglas sobre los datos de la persona, sin modelos de IA: gratuitas, explicables y fáciles de probar.

- **Avisa lo más tarde que todavía sirve:** cuando los días que faltan para la meta igualan a los que quedan de la semana.
- **A la hora en que la persona suele practicar,** una hora antes. Sin historial suficiente, desde las 6 p. m.
- **Insiste menos si se ignora:** tras tres avisos sin respuesta espera 14 días, y tras cinco se calla hasta la próxima práctica.

El aviso sale dentro de la app: si no se abre, no llega.

## Dónde quedan los datos

Solo en el navegador de quien la usa (`localStorage`). Nadie más los ve, pero no aparecen en otro equipo y se pierden si se borran los datos del navegador. Para eso está la copia de seguridad en «Datos».

La primera versión usaba una base de datos en la nube. Se reemplazó para que cualquiera pueda usarla sin cuenta ni configuración, y para no depender de los límites de un servicio externo.

## Tecnología

Next.js 16 exportado como sitio estático, React 19, TypeScript, Tailwind CSS 4 y Zod. Tests con Vitest y Playwright.

- **Las reglas son funciones puras**, separadas de React, y se prueban sin navegador.
- **La tarea y su práctica se guardan juntas**, así que nunca queda una sin la otra.
- **El formato guardado tiene versión.** Los datos anteriores a las habilidades se convierten al abrir la app.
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
  habilidades/        lista, detalle y useSkillActions
  progreso/           resumen de la semana
  ideas/              tarjeta de una idea, la de «Hoy» y la lista
  shared/             lo que usan varias: carga, guardado con aviso, formato de textos
  datos/              copia de seguridad
src/components/ui/    piezas visuales compartidas: botón, ícono, opciones, semana, columnas
src/infra/            guardado en el navegador, copia y reloj
src/domain/           entidades y reglas puras: tareas, habilidades, fechas, progreso, recordatorios, ideas
tests/                unitarios (dominio y guardado) y recorridos en navegador
```

El porqué de cada capa está en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Diseño

Minimalista, pero no vacío: fondo salvia, tarjetas blancas por sección y un verde bosque con toques lima para marcar el avance. En «Hoy», un anillo muestra cuánto va hecho. Las fechas vencidas se ven en ámbar, sin alarmar. Funciona en tema claro y oscuro y pasa las revisiones automáticas de accesibilidad en los dos.
