# Especificación: gestor de tareas inteligente

**Estado:** etapas 1 y 2 construidas (base, tareas propias y copia de seguridad). Las reglas del componente inteligente también están escritas y probadas.

**Cambio de rumbo:** la versión 1 guarda los datos en el navegador, sin servidor. Así no cuesta nada, no pide cuenta y cualquiera puede probarla con un enlace. A cambio, los grupos y los correos, que sí necesitan un servidor, pasan a una versión posterior.

## Resumen

Una aplicación web para anotar tareas, practicar habilidades con constancia y entender cómo se trabaja mejor.

La idea central une las tres partes: **una tarea puede servir para practicar una habilidad. Al completarla, la práctica se registra sola.** De ese historial salen el progreso, los recordatorios y las ideas, sin pedirle a la persona que llene nada más.

### Interpretaciones elegidas

La descripción dejaba estos puntos abiertos. Cada uno se resolvió con la opción más simple:

| Punto abierto | Decisión para la versión 1 |
|---|---|
| Qué significa «inteligente» | Reglas claras sobre los datos de la persona, sin modelos de IA. Son explicables, gratuitas y se pueden probar. |
| Cómo se mide una habilidad | Por constancia: días practicados por semana frente a una meta. La app no afirma qué tan buena es la persona. |
| Dónde viven los datos | En el navegador de cada persona, con copia de seguridad descargable. |
| Tareas en grupo | Versión posterior: compartir exige un servidor y cuentas. |
| Cómo llegan los recordatorios | Aviso dentro de la app al abrirla. Solo sobre habilidades. |
| Vencimiento | Fecha, sin hora. |
| Plataforma e idioma | Web adaptable a celular, en español. |

---

## 1. Experiencia principal y uso diario

**Primera vez.** La persona abre el enlace y ya está en «Hoy», vacía y con el campo de nueva tarea listo. No hay cuenta, recorrido guiado ni formulario.

**Un día normal:**

1. **Abre la app en «Hoy».** Ve lo vencido y lo de hoy. Si hay un recordatorio de una habilidad, aparece en una sola línea arriba.
2. **Anota lo que se le ocurre.** Escribe y presiona Enter. La tarea queda para hoy. Con un toque puede cambiar la fecha o la habilidad antes de guardar.
3. **Completa.** Toca el círculo. La tarea se tacha de inmediato y durante 5 segundos puede deshacerlo. Si estaba vinculada a una habilidad, el aviso lo dice: «Hecha. Inglés: 2 de 3 días esta semana».
4. **Mueve lo que no alcanzó.** Desde la tarea elige «Mañana» u otra fecha.
5. **Mira cómo va, cuando quiera.** En «Progreso» ve la semana, sus habilidades y hasta tres ideas.

**Metas de experiencia, medibles en las pruebas:**

- Anotar una tarea para hoy: escribir y Enter, sin abrir otra pantalla.
- Completar: un toque desde cualquier lista.
- Respuesta visible en menos de 100 ms al crear o completar.
- Todo se puede hacer con teclado. `N` enfoca el campo de nueva tarea cuando no se está escribiendo en otro.

---

## 2. Pantallas y navegación

Barra inferior en celular, columna izquierda en escritorio. Hay cuatro destinos: Hoy, Tareas, Habilidades y Progreso. Datos es secundario: va al pie de la columna en escritorio y al final de cada pantalla en celular.

| Ruta | Pantalla | Propósito |
|---|---|---|
| `/` | **Hoy** | Lo vencido y lo de hoy. Es la pantalla de inicio. |
| `/tareas` | **Tareas** | Todas mis tareas pendientes: Vencidas, Hoy, Próximas, Sin fecha. «Hechas» muestra los últimos 14 días. |
| `/habilidades` | **Habilidades** | Lista con el avance semanal. Crear una nueva. |
| `/habilidades?id=…` | Habilidad | «Practiqué hoy», semanas recientes, tareas vinculadas y ajustes: renombrar, cambiar la meta, pausar, marcar como lograda o eliminar. |
| `/progreso` | **Progreso** | Semana de tareas y constancia por habilidad. Las ideas se suman en la etapa 6. |
| `/datos` | **Datos** | Descargar una copia, restaurarla o borrar todo. |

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
| Habilidades, vacío | «Elige algo que quieras practicar, por ejemplo inglés.» y el formulario abierto. |
| Progreso, sin datos | «Aquí verás tu semana cuando completes tu primera tarea.» |
| El navegador no puede guardar | Nada cambia y un aviso lo explica. |
| Falla al crear una tarea | El texto se queda en el campo. Nunca se pierde lo escrito. |
| Datos dañados | «No pudimos leer tus datos.» Ofrece descargar una copia antes de empezar de nuevo. Nunca se borran solos. |
| Falla una pantalla | «Algo falló en esta pantalla.» con «Reintentar». |

---

## 3. Modelo de datos

Un solo objeto en `localStorage`, con la clave `gestor-tareas`, validado con Zod al leerlo. Está en `src/infra/store.ts`.

```ts
type Data = {
  version: 2;          // sube cuando cambia el formato; al leer se convierte lo anterior
  tasks: Task[];
  skills: Skill[];
  practices: Practice[];
  // etapa 5: reminders
  // etapa 6: ideaResponses
};
```

| Tipo | Campos | Notas |
|---|---|---|
| `Task` | `id`, `title`, `notes`, `due`, `createdAt`, `completedAt`, `postponed`, `skillId` | Sin `completedAt` = pendiente. `postponed` sube solo cuando una fecha existente se mueve hacia adelante. |
| `Skill` | `id`, `name`, `target` (1 a 7), `status`, `createdAt` | `active`, `paused` o `achieved`. Al eliminarla se borra su historial y sus tareas quedan sin habilidad. |
| `Practice` | `skillId`, `taskId`, `date` | Sin tarea = registrada a mano. Si se elimina una tarea completada, su práctica se conserva. |
| `Reminder` (etapa 5) | `skillId`, `kind`, `date`, `dismissedAt` | Máximo uno al día. |
| `IdeaResponse` (etapa 6) | `kind`, `subject`, `response`, `date` | Evita repetir una idea descartada. |
| Grupo (posterior) | `id`, `name`, miembros; la tarea suma `groupId` y responsable | Necesita servidor. |

**El progreso no se guarda, se calcula** a partir de las prácticas y las tareas. Así no puede quedar desactualizado.

### Reglas del guardado

- Cada cambio lee lo último guardado, aplica una función pura y escribe todo de nuevo. Así dos pestañas no se pisan.
- Completar una tarea y registrar su práctica es un solo guardado. Completarla dos veces no cambia nada, y reabrirla deshace ambas.
- Si el navegador rechaza el guardado, los datos anteriores quedan intactos.
- Los datos que no se pueden leer nunca se sobrescriben sin permiso.
- `localStorage` admite unos 5 MB, muy por encima de años de tareas. Algunos navegadores lo borran si la página no se visita en mucho tiempo: se pide almacenamiento persistente y se ofrece la copia.

### Cálculo del progreso

La semana va de lunes a domingo, en la zona horaria de la persona.

| Indicador | Cálculo |
|---|---|
| Avance semanal | Días **distintos** practicados ÷ meta, con tope de 100 %. Tres prácticas en un día cuentan como un día. |
| Constancia | Semanas cumplidas de las últimas 8 terminadas. No cuenta la actual ni la semana en que se creó la habilidad. |
| Tareas de la semana | Las que completé, por día, y la diferencia con el mismo tramo de la semana anterior. Si en ese tramo no hubo ninguna, no se compara. Una tarea eliminada deja de contar. |

Limitación aceptada: si cambia la meta, las semanas pasadas se comparan con la meta nueva. Las semanas en pausa cuentan como no cumplidas.

---

## 4. Componente inteligente

Son funciones puras en `src/domain/`: reciben datos y devuelven una decisión, sin consultar la base ni el reloj. Por eso se pueden probar por completo. Los umbrales son un punto de partida razonable, no un hallazgo: conviene revisarlos con uso real.

### 4.1 Qué observa

De los últimos 28 días: fecha y hora local en que se completan tareas, cuántas se completan por día, cuántas veces se aplaza cada una, días de práctica por habilidad y respuesta a recordatorios e ideas anteriores.

No lee el contenido de las tareas ni las notas. Nada sale del navegador.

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

**Cuándo aparece:** se decide al abrir la app o al volver a ella, a partir de la hora calculada: una hora antes de la mediana de las horas en que registró prácticas en 28 días, entre las 8:00 y las 20:00. Con menos de 5 registros, desde las 18:00. Se muestra como una línea en «Hoy», con «Practiqué hoy» y «Hoy no».

Límite aceptado: si la persona no abre la app, no se entera. Los avisos fuera de la app necesitan un servidor y quedan para después.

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
| `QuickAdd` | Campo siempre visible. Al escribir aparecen las opciones de fecha. Al guardar queda listo para otra. |
| `TaskRow` | Círculo, título y un solo dato secundario por lado. Tocar el círculo completa; tocar el texto abre el panel. |
| `TaskPanel` | Título, fecha, notas, habilidad y «Eliminar», que pide confirmar. Guarda al salir de cada campo. |
| `WeekDots` | Siete puntos, de lunes a domingo. Con texto alternativo: «2 de 3 días esta semana». |
| `Notice` | Línea con recordatorio o idea y como máximo dos acciones. |
| `Toast` | Deshacer y errores. Se anuncia a lectores de pantalla. |

Movimiento: solo al completar (tachado de 150 ms) y al abrir el panel (200 ms). Se elimina con `prefers-reduced-motion`.

**Textos:** cortos, con verbo y sin culpa. «Te faltan 2 días», nunca «Vas atrasado».

---

## 6. Alcance

### MVP, en orden de prioridad

1. Crear, editar, completar, reabrir y eliminar tareas. **Hecho.**
2. «Hoy» y «Tareas», con todos sus estados. **Hecho.**
3. Copia de seguridad. **Hecho.**
4. Habilidades, vínculo con tareas y «Practiqué hoy». **Hecho.**
5. Progreso semanal y constancia. **Hecho.**
6. Recordatorios dentro de la app.
7. Las cuatro ideas.

### Después, según lo que muestre el uso

| Función | Por qué espera |
|---|---|
| Grupos, cuentas y uso en varios equipos | Necesitan servidor y base de datos, con su costo y mantenimiento. Es el primer paso si la app se usa de verdad. |
| Tareas repetidas | Es la primera candidata, pero complica fechas y conteos. |
| Recordatorios de tareas vencidas | «Hoy» ya las muestra primero. |
| Recordatorios por correo o notificación | También necesitan un servidor que los envíe. |
| Abrir sin conexión | Los datos ya son locales; falta guardar la página en el equipo. |
| Escribir fechas en el texto («mañana») | Los botones de fecha ya son rápidos. |
| Subtareas, etiquetas, prioridades, adjuntos, comentarios | Agregan peso sin demostrar valor aún. |
| Ideas escritas por un modelo de IA | Solo si las reglas se quedan cortas. Tiene costo y exige informar qué datos se envían. |

---

## 7. Arquitectura en Next.js

| Pieza | Elección | Motivo |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript estricto | Pedido. Exportado como sitio estático. |
| Datos | `localStorage` y Zod | Sin servidor, cuenta ni costo. |
| Estilos | Tailwind CSS 4, con los colores como variables | |
| Avisos | Sonner | |
| Publicación | GitHub Pages | Gratuita y junto al código. |
| Tests | Vitest y Playwright | |

Sin librería de estado global: `useSyncExternalStore` conecta React con lo guardado.

### Estructura

Las capas, qué puede usar cada una y por qué están en [ARQUITECTURA.md](ARQUITECTURA.md).

### Servidor y cliente

Las páginas (`page.tsx`) son componentes de servidor: se generan al compilar, con título y estructura. Todo lo que lee o cambia datos es de cliente, porque los datos están en el navegador. `Loaded` es la única puerta: muestra la carga, el error de lectura o el contenido.

### Estado

| Qué | Dónde vive |
|---|---|
| Tareas, habilidades y prácticas | `localStorage`, mediante `store.ts` |
| Vista de Tareas y habilidad abierta | URL: `/tareas?ver=hechas`, `/habilidades?id=…` |
| Panel abierto, texto en curso | `useState` |
| Fecha de hoy | Se recalcula cada minuto y al volver a la pestaña |

### Errores

Las funciones que guardan devuelven `true` o `false`. Quien las llama decide el aviso, y solo limpia el campo o cierra el panel si se guardó. Los errores inesperados los recoge `error.tsx`.

### Convenciones

- Código en inglés; textos de la interfaz y rutas en español.
- `domain/` no importa nada de React ni Next.js.
- Una función de una carpeta de `features/` no importa componentes de otra. Lo común sube a `features/shared/` o `components/ui/`.
- Las fechas sin hora son texto `AAAA-MM-DD`. «Hoy» siempre sale de `toLocal(new Date(), zona)`.
- Si cambia el formato guardado, sube `version` y se escribe la conversión con su test.

---

## 8. Plan de implementación

Cada etapa termina en algo que se puede usar y con sus tests en verde. El tamaño es relativo.

| # | Etapa | Tamaño | Está lista cuando |
|---|---|---|---|
| 1 | Base, colores, revisión y publicación automáticas | S | **Hecha.** |
| 2 | Tareas y copia de seguridad | L | **Hecha.** |
| 3 | Habilidades y su vínculo con tareas | M | Completar una tarea vinculada mueve el avance. |
| 4 | Progreso | M | Las cifras coinciden con un conteo manual. |
| 5 | Recordatorios en «Hoy» | S | Aparece uno al día como máximo, desde la hora correcta. |
| 6 | Ideas | S | Aparecen, se usan y se descartan según las reglas. |

**Lista de salida:**

- Todos los flujos funcionan con teclado y con lector de pantalla.
- Sin fallas automáticas de accesibilidad en ninguna pantalla.
- En un celular de gama media con 4G: contenido principal en 2,5 s o menos, y respuesta a cada toque en 200 ms o menos.
- Se ve bien de 320 a 1440 px, en claro y oscuro.

---

## 9. Plan de tests

| Tipo | Herramienta | Qué cubre |
|---|---|---|
| Unitarios | Vitest | Fechas, cambios en tareas, progreso, recordatorios e ideas |
| Integración | Vitest | Guardado: lectura, dos pestañas, falta de espacio, datos dañados y copias |
| Extremo a extremo | Playwright | Recorridos completos, en celular y escritorio |

Todos corren en cada cambio. Solo se publica si pasan.

### Casos críticos ya cubiertos

- **Tareas:** crear; completar dos veces; deshacer; aplazar; editar cerrando con Esc; confirmar antes de eliminar; límites de fecha en la hora local; paso de medianoche.
- **Guardado:** falta de espacio sin perder lo escrito; cambios desde otra pestaña; datos dañados; copia descargada y restaurada.
- **Progreso:** días repetidos, tope de 100 %, límites de semana y semana de creación.
- **Recordatorios:** cada motivo para callar, el día justo, la pausa tras 3 ignorados y el alto tras 5, el empate, la hora y el máximo diario.
- **Ideas:** cada umbral, justo antes y justo después; silencio sin datos; descanso de 7 y 30 días.
- **Accesibilidad:** revisión automática en cada pantalla, en claro y oscuro, y uso completo con teclado.

### Por escribir

| Etapa | Tests |
|---|---|
| 3 | Completar guarda la práctica una vez y reabrir la quita; conversión de datos de la versión 1. Recorrido: vincular, completar y ver subir el avance. |
| 4 | Recorrido: las cifras de la pantalla coinciden con datos conocidos. |
| 5 | Recorrido con reloj simulado: aparece a la hora, «Hoy no» lo oculta y no vuelve ese día. |
| 6 | Recorrido: descartar una idea y que no vuelva al recargar. |

No se persigue un porcentaje de cobertura. La regla es que todo cambio en `domain/`, `model.ts` o `store.ts` llega con su test.
