# Hamburger Rapid

Landing, app móvil y panel administrativo de un local de hamburguesas. Las compras son **simuladas**: no hay cobro.

| Ruta | Carpeta | Qué es |
|---|---|---|
| `/` | `apps/ecommerce` | Landing con la carta de 10 hamburguesas y una página de detalle para cada una (Astro) |
| `/app` | `apps/pwa` | App móvil instalable: Menú, Ofertas, Órdenes y Perfil (React) |
| `/admin` | `apps/admin` | Hamburguesas disponibles, clientes según consumo y estado de la base (React) |
| `/api` | `server` | API y servidor de las tres apps (Express, MySQL) |

## Ejecutar

Requiere Node.js 20 o superior.

```bash
npm run install:all
npm run build:all
npm start            # http://localhost:3000
```

Con Docker: `docker build -t hamburger-rapid . && docker run -p 3000:3000 -e ADMIN_PASSWORD=<tu-contraseña> hamburger-rapid`

## Cambiar la carta

`apps/shared/menu.mjs` contiene hamburguesas, precios, ofertas y moneda. `apps/shared/theme.css` contiene la paleta.
Las proteínas y grasas se suman a partir de los ingredientes (`layers`) de cada hamburguesa. Son **valores estimados** (`INGREDIENTS`): cámbialos por los de tus proveedores.

Las fotos están en `apps/ecommerce/public/burgers`: `<slug>.webp` (1000 px) y `<slug>-mini.webp` (420 px). Provienen de [Unsplash](https://unsplash.com/license), de uso comercial gratuito.

Los textos e ingredientes se actualizan solos en MySQL al arrancar. Para aplicar también precios, stock u hamburguesas nuevas, usa `POST /api/reset` (requiere sesión de administrador), que restablece carta y stock y conserva órdenes y clientes.

## Base de datos

Define `DATABASE_URL`, o bien `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`. Las tablas `burgers`, `customers`, `orders` y `order_items` se crean solas.

Sin esas variables, el servidor trabaja en memoria con clientes de ejemplo y los datos se pierden al reiniciar.

## Acceso de administrador

`/admin` pide la contraseña definida en `ADMIN_PASSWORD`. Usa una larga y única.

- **En local**, sin esa variable, el servidor genera una contraseña temporal en cada arranque y la muestra en la consola.
- **En producción** (`NODE_ENV=production`, como en la imagen Docker) es obligatoria: sin ella el acceso queda cerrado.

La sesión dura 12 horas y se cierra al reiniciar el servidor. Tras 5 intentos fallidos, esa IP espera 15 minutos. Publica siempre con HTTPS.

| Público | Solo administrador |
|---|---|
| `GET /api/health` (sin datos del servidor MySQL) | `GET /api/stats` |
| `GET /api/products` | `POST /api/products`, `DELETE /api/products/:id` |
| `POST /api/orders` | `POST /api/reset`, `GET /api/debug-network` |
