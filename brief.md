### WAWA

# Prueba Técnica — Full-Stack Developer

Brief para candidatos

### Antes de empezar

Gracias por avanzar en nuestro proceso. Esta prueba está diseñada para conocer cómo trabajas de verdad — cómo piensas, cómo decides y cómo conduces a la IA — no para ponerte bajo presión ni para medir cuántas features logras encajar.

Marco de tiempo. Tienes 5 días calendario desde que recibes este brief. No esperamos más de \~5 horas de dedicación total. La ventana amplia es para que trabajes fuera de tu horario actual, sin presión. Si necesitas más tiempo por cualquier motivo, avísanos: la flexibilidad es parte del proceso.

Lo que más nos importa no es que el producto esté completo, sino cómo piensas, cómo conduces a la IA y qué decisiones tomas tú.

### El reto

Queremos que construyas un MVP funcional de un pequeño sistema de planificación de transporte. El dominio es cercano a lo que hacemos, pero no necesitas ningún conocimiento previo del negocio: todo lo que necesitas está aquí.

### Funcionalidad núcleo (obligatoria)

Estas cuatro capacidades son el piso de la prueba. Si alguna no funciona, el resto pesa poco — preferimos un núcleo sólido a muchas features a medias.

● Rutas. Crear y editar rutas. Una ruta es una lista ordenada de puntos geográficos (cada punto con latitud y longitud,

y opcionalmente un nombre).

● Duties. Asignar duties. Un duty es la combinación de una ruta + una unidad (vehículo) + una ventana horaria con

hora de inicio y hora de fin (o inicio + duración; tú eliges cómo modelarlo, pero el fin debe ser explícito). Debe existir al menos una regla de validación de negocio: una misma unidad no puede tener dos duties cuyas ventanas se solapen en el tiempo.

● Vistas de consulta. Una vista de lista de rutas y una vista de detalle de una ruta que muestre sus puntos sobre un

mapa y los duties asignados a esa ruta. El CRUD debe reflejarse en estas vistas.

● Persistencia real. Los datos deben guardarse en una base de datos, no solo en memoria.

Sobre la regla de solapamiento. Es el corazón del ejercicio. Piensa qué pasa cuando dos solicitudes intentan crear duties para la misma unidad al mismo tiempo: nos interesa que la integridad se sostenga, no solo que la validación exista en el camino feliz. No necesitas resolverlo de forma perfecta, pero sí queremos ver que pensaste en ello.

### Funcionalidad opcional (solo si el núcleo quedó sólido)

No es necesario abordar nada de esto. Solo tiene sentido si ya tienes el núcleo bien resuelto y te sobra tiempo.

● Detección y visualización de conflictos de asignación entre duties.

● Documentación de la API (por ejemplo, Swagger / OpenAPI).

● Tests automatizados de la lógica de negocio crítica (la validación de solapamiento es el candidato natural).

● GraphQL y/o Prisma como capa de datos, si te resultan naturales en el stack.

● Integración con un servicio de mapas real (Google Maps u otro) más allá de pintar los puntos.

### Stack requerido

Queremos ver tu trabajo en un stack cercano al nuestro para evaluar el fit real.

| Capa          | Tecnología                                                        |
|---------------|-------------------------------------------------------------------|
| Lenguaje      | TypeScript                                                        |
| Backend       | Nest.js                                                           |
| Frontend      | React o Next.js                                                   |
| Base de datos | MongoDB (preferida) o la que domines si justificas la elección.   |
| Mapa          | Cualquier librería de tu elección (Leaflet, Google Maps, Mapbox…) |

Nota sobre la base de datos: MongoDB es nuestra preferencia por defecto, pero el dominio tiene aristas relacionales y de integridad. Si crees que otra elección sirve mejor al problema, adelante — solo queremos ver el razonamiento detrás.

El harness de IA es tu elección. Usa la herramienta con la que trabajes mejor: Claude Code, Cursor, Copilot, la que prefieras. Queremos que uses IA — no es trampa, es exactamente cómo trabajamos. Lo que evaluamos es cómo la conduces.

## Qué debes entregar

Tres cosas, en un repositorio de Git (GitHub, GitLab, etc.) al que nos des acceso:

● El repositorio. Todo el código del MVP, con instrucciones claras para levantarlo localmente. Conserva tu historial

de commits: nos dice tanto como el código final.

● Bitácora de decisiones (DECISIONS.md). Un markdown breve donde nos cuentes: dónde aceptaste lo que la IA

propuso, dónde la corregiste o rechazaste y por qué, y qué decisiones de arquitectura tomaste tú (no la IA). Nos interesa el criterio, no la longitud.

● README de producto. Explica qué construiste, qué dejaste fuera conscientemente y por qué, y qué harías distinto

con más tiempo.

Recuerda: la bitácora y el README pesan tanto como el código. Es donde vemos cómo piensas.

| Qué evaluamos                                       |                                                                                     |
|-----------------------------------------------------|-------------------------------------------------------------------------------------|
| Para que sepas exactamente qué miramos,             | estos son nuestros cuatro ejes:                                                     |
| Eje                                                 | Qué buscamos                                                                        |
| Conducción de IA                                    | Que guíes a la IA con criterio, no que copies lo que sugiere sin filtro.            |
| Arquitectura y seguridad                            | Diseño sólido y extensible; validación de input e integridad de datos, incluso bajo |
|                                                     | concurrencia.                                                                       |
| Visión de producto                                  | Que entiendas el problema y decidas conscientemente qué construir y qué no.         |
| Ejecución técnica                                   | Que el MVP funcione, levante sin fricción y el código sea legible y mantenible.     |
| Siguiente paso                                      |                                                                                     |
| Después de la entrega tendremos una sesión          | de 45–60 minutos donde nos mostrarás tu trabajo y conversaremos sobre tus           |
| decisiones. No es un examen: es una conversación    | técnica entre pares.                                                                |
| Si tienes cualquier duda sobre el enunciado         | durante los 5 días, escríbenos sin problema. Preguntar bien también es parte de     |
| trabajar bien.                                      |                                                                                     |
| WAWA — Prueba Técnica · Senior Full-Stack Developer |                                                                                     |