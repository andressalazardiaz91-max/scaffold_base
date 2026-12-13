# Cooking with Molly

Platos peruanos con calorías, porción justa, suplemento sugerido y preparación, según el tipo de comida de cada persona.

| Ruta | Carpeta | Qué es |
|---|---|---|
| `/` | `apps/ecommerce` | Web con 12 platos, una página por plato, inicio de sesión y calendario (Astro) |
| `/app` | `apps/pwa` | App móvil instalable: Perfil, Comida y Calendario (React) |
| `/admin` | `apps/admin` | Gráficos de tipo de comida, edades y platos más elegidos (React) |
| `/api` | `server` | API y servidor de las tres apps (Express, MySQL) |

## Ejecutar

Requiere Node.js 20 o superior.

```bash
npm run install:all
npm run build:all
npm start            # http://localhost:3000
```

Con Docker: `docker build -t cooking-with-molly . && docker run -p 3000:3000 -e ADMIN_PASSWORD=<tu-contraseña> cooking-with-molly`

## Cambiar los platos

`apps/shared/dishes.mjs` contiene los platos, sus porciones, suplementos y pasos. `apps/shared/theme.css` contiene la paleta.

Las calorías, los macros y la distribución del plato se calculan con los gramos de `plate` y la tabla `FOODS`. Son **valores estimados**: un nutricionista debe validarlos, igual que los suplementos, antes de publicar.

Las fotos están en `apps/ecommerce/public/platos`: `<slug>.webp` (800 px) y `<slug>-mini.webp` (320 px). Vienen de Wikimedia Commons. Varias licencias obligan a citar al autor: si cambias una foto, actualiza `apps/ecommerce/src/credits.json`, que alimenta `/creditos`. Si agregas un plato, suma su foto a `apps/pwa/public/sw.js` para que se vea sin conexión.

## Cuentas y calendario

Cada persona se registra con nombre, correo, contraseña, año de nacimiento (desde 13 años) y tipo de comida. La misma sesión sirve en la web y en la app, y dura 30 días. Un día queda marcado cuando la persona inicia sesión o abre la web o la app con la sesión abierta. Los días se cuentan con la hora de Lima.

Las contraseñas se guardan cifradas con scrypt. Aún no hay recuperación de contraseña ni verificación de correo.

## Base de datos

Define `DATABASE_URL`, o bien `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`. Las tablas `molly_users`, `molly_sessions`, `molly_visits` y `molly_picks` se crean solas.

Sin esas variables, el servidor trabaja en memoria con 24 personas de ejemplo en el panel, y las cuentas se pierden al reiniciar.

## Acceso de administrador

`/admin` pide la contraseña definida en `ADMIN_PASSWORD`. Usa una larga y única.

- **En local**, sin esa variable, el servidor genera una contraseña temporal en cada arranque y la muestra en la consola.
- **En producción** (`NODE_ENV=production`, como en la imagen Docker) es obligatoria: sin ella el acceso queda cerrado.

La sesión de administrador dura 12 horas y se cierra al reiniciar el servidor. Tras 5 intentos fallidos, esa IP espera 15 minutos. Publica siempre con HTTPS.

| Acceso | Rutas |
|---|---|
| Público | `GET /api/health`, `GET /api/me` (vacío sin sesión), `POST /api/auth/register`, `/login`, `/logout` |
| Con cuenta | `PATCH /api/me`, `PUT` y `DELETE /api/me/picks/:slug` |
| Administrador | `GET /api/stats`, `GET /api/debug-network` |
