# Arquitectura

La regla es una sola: **cada capa depende solo de las de adentro.** Así las reglas de negocio se prueban sin navegador y cambiar dónde se guardan los datos no toca las pantallas.

```
app  →  features  →  components/ui
              ↓
            infra  →  domain
```

| Capa | Qué contiene | Puede usar | No puede usar |
|---|---|---|---|
| `domain/` | La entidad `Task` y sus reglas: crear, editar, completar, repartir en secciones, avance del día. También fechas, progreso, recordatorios e ideas. | Nada más que sí misma | React, Next, el navegador, el guardado |
| `infra/` | Guardado en `localStorage` con validación Zod, copia de seguridad, reloj del navegador | `domain` | Pantallas y componentes |
| `components/ui/` | Botón, ícono, esqueleto de carga: solo dibujan | — | Datos, guardado, pantallas |
| `features/` | Pantallas por función. `useTaskActions` une reglas, guardado y avisos: es el único lugar que decide qué pasa al tocar algo | `domain`, `infra`, `components` | Rutas |
| `app/` | Rutas de Next.js | Todo lo anterior | — |

ESLint hace cumplir la tabla (`no-restricted-imports` en `eslint.config.mjs`). Una importación prohibida falla en `npm run lint` y en la integración continua.

## Decisiones

- **Funciones puras en el dominio.** Reciben datos y devuelven datos nuevos. Por eso las 43 pruebas unitarias corren en menos de un segundo, sin simular un navegador.
- **Un solo lugar para los casos de uso.** Antes, el componente de la lista también guardaba y mostraba avisos. Ahora `useTaskActions` lo hace y el componente solo dibuja. Si mañana los datos van a un servidor, cambia ese archivo y `infra/`, no las pantallas.
- **El formato de fechas es presentación.** «hace 2 días» o «mañana» vive en `features/tasks/format.ts`, no en el dominio: la regla es la fecha, la frase es cómo se muestra.
- **Lo guardado se valida al leerlo.** Si está dañado, la app no lo sobrescribe y ofrece descargarlo.
