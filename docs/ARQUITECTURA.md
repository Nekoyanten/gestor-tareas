# Arquitectura

La regla es una sola: **cada capa depende solo de las de adentro.** Así las reglas de negocio se prueban sin navegador y cambiar dónde se guardan los datos no toca las pantallas.

```
app  →  features  →  components/ui
              ↓
            infra  →  domain
```

| Capa | Qué contiene | Puede usar | No puede usar |
|---|---|---|---|
| `domain/` | La entidad `Task` y sus reglas: crear, editar, completar, repartir en secciones, avance del día. `Skill` y `Practice`, y en `workspace.ts` lo que las une con las tareas. También fechas, progreso, recordatorios e ideas. | Nada más que sí misma | React, Next, el navegador, el guardado |
| `infra/` | Guardado en `localStorage` con validación Zod, copia de seguridad, reloj del navegador | `domain` | Pantallas y componentes |
| `components/ui/` | Botón, ícono, opciones, puntos de la semana, columnas, lista vacía, esqueleto de carga: solo dibujan | — | Datos, guardado, pantallas |
| `features/` | Pantallas por función. `useTaskActions` y `useSkillActions` unen reglas, guardado y avisos: son los únicos lugares que deciden qué pasa al tocar algo | `domain`, `infra`, `components` | Rutas |
| `app/` | Rutas de Next.js | Todo lo anterior | — |

ESLint hace cumplir la tabla (`no-restricted-imports` en `eslint.config.mjs`). Una importación prohibida falla en `npm run lint` y en la integración continua.

## Decisiones

- **Funciones puras en el dominio.** Reciben datos y devuelven datos nuevos. Por eso las pruebas unitarias corren en menos de un segundo, sin simular un navegador.
- **Un solo lugar para los casos de uso.** Antes, el componente de la lista también guardaba y mostraba avisos. Ahora `useTaskActions` lo hace y el componente solo dibuja. Si mañana los datos van a un servidor, cambia ese archivo y `infra/`, no las pantallas.
- **El formato de fechas es presentación.** «hace 2 días» o «mañana» vive en `features/shared/format.ts`, no en el dominio: la regla es la fecha, la frase es cómo se muestra.
- **La práctica sigue a la tarea.** Completar, reabrir o cambiar la habilidad pasa por `workspace.ts`, que devuelve tareas y prácticas en un solo cambio. Las pantallas no pueden actualizar una y olvidar la otra.
- **El formato guardado tiene versión.** `store.ts` tiene un paso por versión y los aplica en orden, así que una copia de seguridad antigua también se puede restaurar. El resultado siempre se valida.
- **Mostrar un recordatorio es anotarlo.** El dominio decide cuál corresponde y la pantalla solo lo guarda como mostrado. Así hay uno al día aunque se recargue, y se sabe cuáles se ignoraron.
- **Las rutas unen las funciones.** «Hoy» recibe el recordatorio y la idea desde `app/page.tsx`, así `tasks/` no conoce a `habilidades/` ni a `ideas/`.
- **Lo guardado se valida al leerlo.** Si está dañado, la app no lo sobrescribe y ofrece descargarlo.
