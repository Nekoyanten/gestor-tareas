# Especificación: gestor de tareas inteligente

**Estado:** etapas 0, 1 y 2 construidas (base, acceso y tareas propias). El esquema de datos, los permisos y las reglas del componente inteligente también están escritos y probados.

## Resumen

Una aplicación web para anotar tareas propias y de grupo, practicar habilidades con constancia y entender cómo se trabaja mejor.

La idea central une las tres partes: **una tarea puede servir para practicar una habilidad. Al completarla, la práctica se registra sola.** De ese historial salen el progreso, los recordatorios y las ideas, sin pedirle a la persona que llene nada más.

### Interpretaciones elegidas

La descripción dejaba estos puntos abiertos. Cada uno se resolvió con la opción más simple:

| Punto abierto | Decisión para la versión 1 |
|---|---|
| Qué significa «inteligente» | Reglas claras sobre los datos de la persona, sin modelos de IA. Son explicables, gratuitas y se pueden probar. |
| Cómo se mide una habilidad | Por constancia: días practicados por semana frente a una meta. La app no afirma qué tan buena es la persona. |
| Quién ve las habilidades | Solo su dueño, incluso cuando la tarea es de un grupo. |
| Responsables de una tarea de grupo | Uno o ninguno. Completarla la cierra para todos. |
| Roles en un grupo | Dueño y miembro. Todos crean, editan y completan. |
| Cómo llegan los recordatorios | Correo y aviso dentro de la app. Solo sobre habilidades. |
| Vencimiento | Fecha, sin hora. |
| Plataforma e idioma | Web adaptable a celular, en español. Necesita conexión. |

---

## 1. Experiencia principal y uso diario

**Primera vez.** La persona escribe su correo, abre el enlace que recibe (o escribe el código, si el mensaje lo trae) y entra a «Hoy», que está vacía y con el campo de nueva tarea listo. No hay recorrido guiado ni formulario de perfil. La zona horaria se toma del navegador.

**Un día normal:**

1. **Abre la app en «Hoy».** Ve lo vencido y lo de hoy. Si hay un recordatorio de una habilidad, aparece en una sola línea arriba.
2. **Anota lo que se le ocurre.** Escribe y presiona Enter. La tarea queda para hoy. Con un toque puede cambiar fecha, grupo o habilidad antes de guardar.
3. **Completa.** Toca el círculo. La tarea se tacha de inmediato y durante 5 segundos puede deshacerlo. Si estaba vinculada a una habilidad, el aviso lo dice: «Hecha. Inglés: 2 de 3 días esta semana».
4. **Mueve lo que no alcanzó.** Desde la tarea elige «Mañana» u otra fecha.
5. **Mira cómo va, cuando quiera.** En «Progreso» ve la semana, sus habilidades y hasta tres ideas.

**Metas de experiencia, medibles en las pruebas:**

- Anotar una tarea para hoy: escribir y Enter, sin abrir otra pantalla.
- Completar: un toque desde cualquier lista.
- Respuesta visible en menos de 100 ms al crear o completar, sin esperar al servidor.
- Todo se puede hacer con teclado. `N` enfoca el campo de nueva tarea cuando no se está escribiendo en otro.

---

## 2. Pantallas y navegación

Cuatro destinos: barra inferior en celular, columna izquierda en escritorio. Ajustes se abre desde las iniciales de la persona.

| Ruta | Pantalla | Propósito |
|---|---|---|
| `/hoy` | **Hoy** | Lo vencido y lo de hoy asignado a mí. Es la pantalla de inicio. |
| `/tareas` | **Tareas** | Todas mis tareas pendientes: Vencidas, Hoy, Próximas, Sin fecha. «Hechas» muestra los últimos 14 días. |
| `/grupos/[id]` | Grupo | Tareas del grupo, con su responsable. Miembros e invitación en un panel. |
| `/habilidades` | **Habilidades** | Lista con el avance semanal. Crear, pausar y marcar como lograda. |
| `/habilidades/[id]` | Habilidad | Semanas recientes, tareas vinculadas y «Practiqué hoy». |
| `/progreso` | **Progreso** | Semana de tareas, constancia por habilidad e ideas. |
| `/ajustes` | Ajustes | Nombre, zona horaria, recordatorios, cerrar sesión y borrar cuenta. |
| `/entrar` | Entrar | Correo, y luego enlace o código. |
| `/invitacion/[codigo]` | Invitación | Muestra un botón para unirse. Si no hay sesión, pide entrar y vuelve. |

Los grupos no son un quinto destino. Se cambian con un selector en la parte alta de Tareas: `Mías · Casa · Trabajo · + Grupo`.

Una tarea se edita en un **panel** sobre la lista: lateral en escritorio, inferior en celular. No tiene página propia en la versión 1.

```
┌────────────────────────────┐    ┌────────────────────────────┐
│ Hoy                    (N) │    │ Progreso               (N) │
│ viernes 5 de marzo         │    │                            │
│                            │    │ Esta semana                │
│ Inglés: te faltan 2 días   │    │ 14 tareas hechas           │
│ [Practiqué hoy]     Hoy no │    │ 3 más que la anterior      │
│                            │    │ L ▇  M ▅  M ▇  J ▂  V ▃    │
│ + Nueva tarea para hoy     │    │                            │
│                            │    │ Habilidades                │
│ Vencidas                   │    │ Inglés            2 de 3   │
│ ○ Enviar factura     ayer  │    │ ● ● ○ · · · ·              │
│                            │    │ Cumpliste 5 de 8 semanas   │
│ Hoy                        │    │                            │
│ ○ Leer un artículo  Inglés │    │ Ideas                      │
│ ○ Comprar pan         Casa │    │ Has movido «Llamar al      │
│ ● Pagar la luz             │    │ banco» 3 veces.            │
├────────────────────────────┤    │ [Abrir tarea]    Descartar │
│ Hoy  Tareas  Habil.  Progr.│    ├────────────────────────────┤
└────────────────────────────┘    └────────────────────────────┘
```

### Estados de cada pantalla

| Situación | Qué ve la persona |
|---|---|
| Cargando | El título y la navegación reales, con 3 filas grises. Sin ruedas giratorias. |
| Hoy, vacío | «Nada para hoy.» y el campo de nueva tarea enfocado. |
| Hoy, todo hecho | «Terminaste lo de hoy.» |
| Habilidades, vacío | «Elige algo que quieras practicar, por ejemplo inglés.» y «Nueva habilidad». |
| Progreso, sin datos | «Aquí verás tu semana cuando completes tu primera tarea.» |
| Falla una acción | La lista vuelve a como estaba y aparece un aviso con «Reintentar». |
| Falla al crear una tarea | El texto vuelve al campo. Nunca se pierde lo escrito. |
| Falla una pantalla | «No pudimos cargar tus tareas.» con «Reintentar». La navegación sigue activa. |
| Sin conexión | Franja «Sin conexión. Los cambios no se guardarán.» |
| Sin permiso, o no existe | El mismo mensaje en los dos casos: «No encontramos esto, o ya no tienes acceso.» |

---

## 3. Modelo de datos

Postgres. El SQL completo está en `supabase/migrations/0001_inicial.sql`.

```mermaid
erDiagram
  profiles ||--|| user_settings : tiene
  profiles ||--o{ group_members : pertenece
  groups ||--o{ group_members : reune
  groups ||--o{ tasks : contiene
  profiles ||--o{ tasks : responde
  profiles ||--o{ skills : practica
  tasks ||--o{ task_skills : ayuda
  skills ||--o{ task_skills : recibe
  skills ||--o{ practice_logs : acumula
  skills ||--o{ reminders : genera
  profiles ||--o{ idea_responses : responde
```

| Tabla | Campos principales | Notas |
|---|---|---|
| `profiles` | `id`, `display_name` | Visible para quien comparte un grupo. |
| `user_settings` | `timezone`, `reminders_enabled`, `reminder_hour` | Privada. Hora vacía = automática. |
| `groups` | `name`, `owner_id`, `invite_code` | El dueño puede cambiar el código para anular invitaciones. |
| `group_members` | `group_id`, `user_id` | Al crear un grupo, su dueño entra solo. |
| `tasks` | `title`, `notes`, `due_date`, `group_id`, `assignee_id`, `completed_at`, `completed_by`, `postponed_count` | Sin grupo = propia. Sin `completed_at` = pendiente. |
| `skills` | `name`, `weekly_target` (1 a 7), `status` | `active`, `paused` o `achieved`. |
| `task_skills` | `task_id`, `user_id`, `skill_id` | Una habilidad por tarea y persona. |
| `practice_logs` | `skill_id`, `task_id`, `practiced_on` | Sin tarea = registrada a mano. |
| `reminders` | `skill_id`, `kind`, `sent_on`, `emailed_at`, `email_attempts`, `dismissed_at` | Uno por persona y día, garantizado por la base de datos. |
| `idea_responses` | `kind`, `subject`, `response` | Evita repetir una idea descartada. |

**El progreso no se guarda, se calcula** a partir de `practice_logs` y `tasks`. Así no puede quedar desactualizado.

### Reglas que garantiza la base de datos

- Completar una tarea y registrar su práctica ocurre en una sola operación: `complete_task`. Repetirla no cambia nada. `reopen_task` deshace ambas.
- La práctica es de **quien completa** la tarea, en su propia habilidad y con su fecha local.
- Solo se asigna a miembros del grupo. Si alguien sale, sus tareas quedan sin responsable.
- `postponed_count` sube solo cuando una fecha existente se mueve hacia adelante.
- Los permisos (RLS) se aplican en cada tabla. Un error en la interfaz no expone datos ajenos.

### Cálculo del progreso

La semana va de lunes a domingo, en la zona horaria de la persona.

| Indicador | Cálculo |
|---|---|
| Avance semanal | Días **distintos** practicados ÷ meta, con tope de 100 %. Tres prácticas en un día cuentan como un día. |
| Constancia | Semanas cumplidas de las últimas 8 terminadas. No cuenta la actual ni la semana en que se creó la habilidad. |
| Tareas de la semana | Las que completé, por día, y la diferencia con el mismo tramo de la semana anterior. |

Limitación aceptada: si cambia la meta, las semanas pasadas se comparan con la meta nueva.

En los grupos no se muestran comparaciones entre personas.

---

## 4. Componente inteligente

Son funciones puras en `src/domain/`: reciben datos y devuelven una decisión, sin consultar la base ni el reloj. Por eso se pueden probar por completo. Los umbrales son un punto de partida razonable, no un hallazgo: conviene revisarlos con uso real.

### 4.1 Qué observa

De los últimos 28 días: fecha y hora local en que se completan tareas, cuántas se completan por día, cuántas veces se aplaza cada una, días de práctica por habilidad y respuesta a recordatorios e ideas anteriores.

No lee el contenido de las tareas ni las notas, y no analiza a otros miembros del grupo.

### 4.2 Ideas

Se calculan al abrir la pantalla, en este orden de prioridad. «Hoy» muestra como máximo una, solo si no hay recordatorio. «Progreso» muestra hasta tres.

| Idea | Condición exacta | Mensaje | Acción |
|---|---|---|---|
| **Sobrecarga** | 10 o más días con tareas completadas; la carga de hoy (pendientes hasta hoy + hechas hoy) es de 5 o más y al menos el doble de lo habitual; y hoy aún no alcanza lo habitual. *Habitual* = mediana de tareas en los días en que completó alguna. | «Hoy tienes 9 tareas y sueles completar 4. Elige las importantes y mueve el resto.» | Ver tareas |
| **Aplazada** | Tarea pendiente movida hacia adelante 3 o más veces. | «Has movido “Llamar al banco” 3 veces. ¿La divides en algo más pequeño o la quitas?» | Abrir tarea |
| **Ajustar meta** | Habilidad activa con 4 semanas completas, ninguna cumplida y algo de práctica. Propone el promedio redondeado, mínimo 1. | «En inglés practicas unos 2 días por semana. ¿Bajamos la meta de 5 a 2?» | Cambiar meta |
| **Mejor momento** | 20 o más tareas completadas en 8 o más días, y la mitad o más en una franja: mañana (5 a 11), tarde (12 a 17) o noche (18 a 4). | «Completas el 62 % de tus tareas en la mañana. Puede ser buen momento para lo importante.» | Entendido |

- **Sin datos suficientes no hay idea.** No se muestra una versión débil.
- Descartar oculta esa idea 30 días. Usarla, 7 días.
- La hora es la de marcar la tarea, que puede no ser la de hacerla. Por eso el mensaje dice «puede ser».

### 4.3 Recordatorios

**Principio:** avisar lo más tarde posible, cuando todavía sirve. Si la persona no responde, insistir menos.

Definiciones: `faltan` = meta − días practicados esta semana. `quedan` = días hasta el domingo, incluido hoy.

Para cada habilidad, en este orden:

1. **No avisar** si no está activa, si ya practicó hoy, si cumplió la meta o si la habilidad tiene menos de 2 días.
2. Contar los **ignorados**: recordatorios enviados después del último día de práctica.
   - 5 o más: no avisar hasta que vuelva a practicar.
   - 3 o 4: enviar uno de tipo `retomar` solo si pasaron 14 días desde el último. Propone retomar, bajar la meta o pausar.
3. **Avisar** con tipo `meta` si `faltan ≥ quedan` y esta semana hubo menos de 2 avisos de esa habilidad.

Entre todas las habilidades se elige **una**: la de mayor `faltan ÷ quedan`. Si empatan, la que lleva más tiempo sin practicarse. El máximo es un recordatorio por persona al día.

*Ejemplo:* con meta de 3 y ninguna práctica, el primer aviso llega el viernes. Con 2 días hechos, el domingo.

**Hora de envío:** la que elija la persona. En automático, una hora antes de la mediana de las horas en que registró prácticas en 28 días, entre las 8:00 y las 20:00. Con menos de 5 registros, a las 18:00.

**Proceso de envío**, en `POST /api/cron/recordatorios`:

1. `pg_cron` lo llama cada hora mediante `pg_net`, con `Authorization: Bearer <CRON_SECRET>`. Sin el secreto responde 401.
2. Toma a las personas con recordatorios activos cuya hora local ya llegó, hasta las 21:00, y sin recordatorio hoy. Si una ejecución falla, la siguiente la recupera.
3. Inserta el recordatorio con `on conflict (user_id, sent_on) do nothing`. **Solo si insertó** envía el correo.
4. Si el correo falla, suma `email_attempts` y reintenta la hora siguiente, hasta 3 veces. El aviso dentro de la app se ve igual.
5. Un error con una persona se registra y no detiene a las demás.

El correo enlaza a la habilidad y permite desactivar los recordatorios.

---

## 5. Diseño visual

Sobrio y silencioso: fondo casi neutro, un solo color de acento y jerarquía hecha con tamaño y espacio.

### Color

| Uso | Claro | Oscuro |
|---|---|---|
| Fondo | `#F7F8F7` | `#111614` |
| Superficie (paneles, campos) | `#FFFFFF` | `#1A211E` |
| Línea divisoria | `#DDE2DF` | `#2D3732` |
| Borde de controles | `#7F8A85` | `#74807A` |
| Texto | `#18211D` | `#E8EDEA` |
| Texto secundario | `#56625C` | `#A3AFA9` |
| Acento | `#1C6B52` | `#6CC7A5` |
| Texto sobre acento | `#FFFFFF` | `#0C1512` |
| Peligro | `#A8322A` | `#F09A92` |
| Aviso (vencida) | `#805300` | `#E0B45C` |

Contraste calculado sobre fondo y superficie: 5,9:1 o más en textos y 3,3:1 o más en bordes de controles. Cumple WCAG AA. El tema sigue al sistema.

El acento se reserva para la acción principal, lo completado y el avance. El color nunca es la única señal: una tarea vencida también dice «ayer».

### Tipografía y espacio

- **Figtree**, con `next/font`. Pesos 400 y 600.
- Tamaños: 28 (título de pantalla), 18 (sección), 16 (texto y campos), 14 (datos secundarios). Nada menor a 14.
- Espacios en múltiplos de 4. 32 entre secciones. Ancho máximo de lectura: 640 px.
- Filas de 48 px o más y áreas táctiles de 44 × 44 px o más.
- Radio de 8 en campos y botones, 12 en paneles. Sombra solo en lo que flota.

### Componentes clave

| Componente | Comportamiento |
|---|---|
| `QuickAdd` | Campo siempre visible. Al escribir aparecen tres opciones: fecha, grupo y habilidad. Al guardar queda listo para otra. |
| `TaskRow` | Círculo, título y un solo dato secundario por lado. Tocar el círculo completa; tocar el texto abre el panel. |
| `TaskPanel` | Título, notas, fecha, responsable, habilidad y «Eliminar», que pide confirmar. Guarda al salir de cada campo. |
| `WeekDots` | Siete puntos, de lunes a domingo. Con texto alternativo: «2 de 3 días esta semana». |
| `Notice` | Línea con recordatorio o idea y como máximo dos acciones. |
| `Toast` | Deshacer y errores. Se anuncia a lectores de pantalla. |

Movimiento: solo al completar (tachado de 150 ms) y al abrir el panel (200 ms). Se elimina con `prefers-reduced-motion`.

**Textos:** cortos, con verbo y sin culpa. «Te faltan 2 días», nunca «Vas atrasado».

---

## 6. Alcance

### MVP, en orden de prioridad

1. Entrar con el correo, sin contraseña.
2. Crear, editar, completar, reabrir y eliminar tareas propias.
3. «Hoy» y «Tareas», con todos sus estados.
4. Habilidades, vínculo con tareas y «Practiqué hoy».
5. Progreso semanal y constancia.
6. Grupos: crear, invitar con enlace, asignar y salir.
7. Recordatorios por correo y en la app.
8. Las cuatro ideas.
9. Ajustes y borrar cuenta.

Si hay que recortar, se empieza por el final de la lista, salvo borrar cuenta, que debe estar antes de abrir la app al público.

### Después, según lo que muestre el uso

| Función | Por qué espera |
|---|---|
| Tareas repetidas | Es la primera candidata, pero complica fechas y conteos. |
| Recordatorios de tareas vencidas | «Hoy» ya las muestra primero. |
| Notificaciones push | Requieren instalar la app en algunos celulares. El correo sirve para validar. |
| Cambios de grupo en vivo | Basta con actualizar al volver a la pestaña. |
| Uso sin conexión | Obliga a resolver conflictos entre dispositivos. |
| Escribir fechas en el texto («mañana») | Los botones de fecha ya son rápidos. |
| Subtareas, etiquetas, prioridades, adjuntos, comentarios | Agregan peso sin demostrar valor aún. |
| Ideas escritas por un modelo de IA | Solo si las reglas se quedan cortas. Tiene costo y exige informar qué datos se envían. |

---

## 7. Arquitectura en Next.js

| Pieza | Elección | Motivo |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript estricto | Pedido. |
| Datos y sesión | Supabase: Postgres, Auth y RLS | Resuelve base de datos, acceso y permisos en un servicio. |
| Validación | Zod | Un esquema por acción, en el servidor. |
| Estilos | Tailwind CSS 4, con los colores como variables | |
| Avisos | Sonner | |
| Correo | Resend | También como SMTP de Supabase: su correo incluido es solo para pruebas y, en el plan gratuito, no permite cambiar la plantilla. Por eso el acceso acepta el enlace estándar además del código. |
| Tests | Vitest, PGlite y Playwright | |

Sin librería de estado global, sin caché de datos en el cliente y sin API propia, salvo la ruta del proceso programado.

### Estructura

```
src/
  app/
    (app)/                    # requiere sesión; layout con la navegación
      hoy/  tareas/  grupos/[id]/  habilidades/  progreso/  ajustes/
        page.tsx  loading.tsx
      error.tsx  not-found.tsx
    entrar/  auth/confirmar/  invitacion/[codigo]/
    api/cron/recordatorios/route.ts
  proxy.ts                    # renueva la sesión y redirige a /entrar
  features/
    auth/        actions.ts  schema.ts  timezone.ts  SignInForm.tsx
    tasks/       model.ts  queries.ts  actions.ts  schema.ts  TaskBoard.tsx  QuickAdd.tsx  TaskRow.tsx  TaskPanel.tsx
    groups/      ...
    skills/      ...
    progress/    ...
  domain/                     # reglas puras, ya incluidas: dates, progress, reminders, ideas
  components/                 # Button, Panel, Notice, WeekDots
  lib/                        # supabase/server.ts, supabase/admin.ts, session.ts, result.ts, email.ts
supabase/migrations/          # ya incluida
tests/unit/  tests/integration/  tests/e2e/
```

### Servidor y cliente

| Servidor | Cliente |
|---|---|
| Páginas, lectura de datos, cálculo de progreso e ideas | `TaskBoard`, `QuickAdd`, `TaskPanel` y avisos |

- Las páginas leen con `queries.ts` y pasan datos simples a los componentes de cliente.
- Los cambios van por Server Actions en `actions.ts`.
- Next.js 16 crea los proyectos con `cacheComponents`. Los datos de la persona se leen en cada visita, dentro del `Suspense` que aporta `loading.tsx`. **No usar `use cache` con datos personales.**
- `proxy.ts` es una comodidad, no la seguridad. Cada acción verifica la sesión y RLS decide el acceso.

### Estado

| Qué | Dónde vive |
|---|---|
| Tareas, habilidades, progreso | Servidor |
| Cambio aún sin confirmar | `useOptimistic` en `TaskBoard` |
| Vista de Tareas (pendientes o hechas) | URL: `/tareas?ver=hechas` |
| Panel abierto, texto en curso | `useState` |

Al volver a la pestaña se llama `router.refresh()`, para traer los cambios del grupo.

### Contrato de las acciones y errores

```ts
type Result<T = void> =
  | { ok: true; data: T }
  | { ok: false; code: 'invalid' | 'not_found' | 'unauthenticated' | 'unavailable'; message: string };
```

1. Toda acción sigue el mismo orden: validar con Zod, verificar sesión, ejecutar, `revalidatePath('/', 'layout')` y devolver `Result`.
2. Los errores **esperados** se devuelven. Los **inesperados** se registran en el servidor y llegan como `unavailable`, sin detalles técnicos.
3. El cliente aplica el cambio al instante. Si recibe `ok: false`, `useOptimistic` lo revierte y sale el aviso. Con `unauthenticated` lleva a `/entrar` y conserva el texto.
4. Al crear, el cliente genera el `id` de la tarea (`crypto.randomUUID()`). Un reintento con el mismo `id` no la duplica.
5. Si falla una lectura, `error.tsx` ofrece reintentar con la función `retry` que entrega Next.js.
6. Si dos personas editan la misma tarea, gana el último cambio **por campo**: cada guardado envía solo el campo modificado.

### Convenciones

- Código en inglés; textos de la interfaz y rutas en español.
- `domain/` no importa nada de React, Next.js ni Supabase.
- Una función de una carpeta de `features/` no importa componentes de otra. Lo común sube a `components/`.
- Las fechas sin hora son texto `AAAA-MM-DD`. «Hoy» siempre sale de `toLocal(new Date(), zona)`.
- Cada cambio del esquema es una migración nueva. Nunca se edita una ya aplicada.
- La clave `service_role` solo se usa en `lib/supabase/admin.ts`, que importa `server-only`, para el proceso programado y el borrado de cuentas.
- Borrar una cuenta: primero sus tareas propias, luego el usuario. Se avisa que los grupos que le pertenecen también se borran.

---

## 8. Plan de implementación

Cada etapa termina en algo que se puede usar y con sus tests en verde. El tamaño es relativo.

| # | Etapa | Tamaño | Está lista cuando |
|---|---|---|---|
| 0 | Base: proyecto, migración, tipos, colores, integración continua | S | Un cambio en GitHub corre tipos, lint, tests y compilación. |
| 1 | Entrar, navegación, `proxy.ts` | S | Una persona entra con enlace o código y sin sesión no ve nada. |
| 2 | Tareas propias: Hoy, Tareas, panel, deshacer | L | Se usa a diario. Cumple los estados de la sección 2. |
| 3 | Habilidades y su vínculo con tareas | M | Completar una tarea vinculada mueve el avance. |
| 4 | Progreso | M | Las cifras coinciden con un conteo manual. |
| 5 | Grupos | M | Dos cuentas comparten tareas y una tercera no las ve. |
| 6 | Recordatorios | M | Llega uno al día como máximo, a la hora local correcta. |
| 7 | Ideas | S | Aparecen, se usan y se descartan según las reglas. |
| 8 | Cierre: ajustes, borrar cuenta, accesibilidad y rendimiento | M | Pasa la lista de abajo. |

Las etapas 4 y 5 no dependen entre sí y pueden ir en paralelo.

**Lista de salida:**

- Todos los flujos funcionan con teclado y con lector de pantalla.
- Sin fallas automáticas de accesibilidad en ninguna pantalla.
- En un celular de gama media con 4G: contenido principal en 2,5 s o menos, y respuesta a cada toque en 200 ms o menos.
- Se ve bien de 320 a 1440 px, en claro y oscuro.
- Copias de seguridad activas y registro de errores del servidor revisado.

---

## 9. Plan de tests

| Tipo | Herramienta | Qué cubre | Cuándo corre |
|---|---|---|---|
| Unitarios | Vitest | Fechas, progreso, recordatorios e ideas | En cada cambio |
| Integración | Vitest + PGlite | Migración real: completar, permisos, grupos | En cada cambio |
| Integración | Vitest + Supabase local | Server Actions y proceso de recordatorios | Antes de fusionar |
| Extremo a extremo | Playwright | Recorridos completos, en celular y escritorio | Antes de fusionar |

**Ya escritos:** 52 tests de Vitest y 18 recorridos de Playwright, que se ejecutan en escritorio y celular contra Supabase local.

### Casos críticos ya cubiertos

- **Completar:** guarda la práctica una sola vez, reabrir la quita, usa la fecha local, no suma si la habilidad está en pausa y, en un grupo, la práctica es de quien completa.
- **Permisos:** alguien externo no ve, crea ni completa; no se asigna a no miembros; el dueño no puede salir; las habilidades ajenas no se ven ni se vinculan.
- **Progreso:** días repetidos, tope de 100 %, límites de semana y semana de creación.
- **Recordatorios:** cada motivo para callar, el día justo, la pausa tras 3 ignorados y el alto tras 5, el empate, la hora y el máximo diario.
- **Ideas:** cada umbral, justo antes y justo después; silencio sin datos; descanso de 7 y 30 días.

- **Tareas y acceso (recorridos):** crear, completar, deshacer y recargar; respuesta perdida sin duplicar; errores al completar y al editar; sesión vencida sin perder lo escrito; enlace, código equivocado y privacidad entre cuentas; teclado y accesibilidad.

### Por escribir en cada etapa

| Etapa | Tests |
|---|---|
| 3 | *E2E:* vincular una tarea, completarla y ver subir el avance. |
| 5 | *E2E con dos sesiones:* invitar, asignar, completar y verlo desde la otra cuenta. |
| 6 | *Integración:* 401 sin secreto, dos ejecuciones simultáneas envían un correo, un correo fallido se reintenta y no afecta a otras personas, zonas horarias distintas. |
| 7 | *E2E:* descartar una idea y que no vuelva al recargar. |
| 8 | *E2E:* revisión con axe en cada pantalla y el recorrido principal solo con teclado. |

No se persigue un porcentaje de cobertura. La regla es que todo cambio en `domain/` o en la migración llega con su test.
