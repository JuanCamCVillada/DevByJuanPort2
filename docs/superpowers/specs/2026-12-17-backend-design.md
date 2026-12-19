# Backend del portafolio (aprobado)

## Intención
Juan entra con su cuenta, registra bitácora y proyectos, y la landing los muestra.

## Dentro y fuera
- Dentro: base de datos, inicio de sesión, subida de imágenes, crear/editar/borrar, lectura pública.
- Fuera: diseño de UI (se hace aparte), comentarios, cuentas de visitantes, varios editores.
- Sería un fallo: que alguien más pueda escribir o leer borradores.

## Opciones
- **A. Next.js + Supabase:** poco código; descartada porque Juan quiere backend propio.
- **B. Next.js + Payload CMS:** descartada por lo mismo, y es la más pesada.
- **C. Backend propio** (elegida por Juan, con prioridad en que sea muy rápido). Propuesta de Claude: **TypeScript + Hono sobre Bun, con SQLite** (la base vive en el mismo servidor, sin viaje de red). Alternativa: Go + SQLite, algo más rápido pero es otro lenguaje. Necesita un servidor con disco persistente (VPS, Fly.io o Railway), no sirve el modo serverless.

## Datos
- **bitacora:** título, descripción, contenido (Markdown), publicado. Slug y fecha automáticos.
- **proyectos:** imagen, título, descripción breve, enlace (dominio o subdominio del proyecto), publicado. El clic lleva al enlace; no hay página de detalle.

## Seguridad
- Un solo administrador; registro de usuarios desactivado.
- La API exige sesión para escribir y para leer borradores, también al subir imágenes. Contraseña guardada con hash, cookie de sesión HttpOnly y límite de intentos de ingreso.
- Las imágenes se guardan en el disco del servidor y son públicas por URL, incluidas las de borradores.
- Copia de seguridad del archivo SQLite y de las imágenes.

## Entrega de esta fase
Panel `/admin` funcional sin estilos y funciones de lectura para que la landing consuma el contenido.

## Comprobación
Un script que verifique que sin sesión no se puede escribir ni leer borradores.
