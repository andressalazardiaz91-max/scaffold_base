# Cooking with Molly

Recomienda platos peruanos según los datos de cada persona: calorías, porción, suplemento y preparación.

| Ruta | Carpeta | Qué es |
|---|---|---|
| `/` | `apps/ecommerce` | Web con 12 platos, recomendación personal, una página por plato y calendario (Astro) |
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

Las calorías, los macros y la distribución se calculan con los gramos de `plate` y `apps/shared/foods.mjs`. Ese archivo copia los valores por 100 g de las Tablas peruanas de composición de alimentos (INS, 2025) y del USDA, con el código de cada alimento. La página `/fuentes` los muestra.

## Recomendaciones

`apps/shared/plan.mjs` calcula la meta de calorías (Mifflin-St Jeor y nivel de actividad de FAO/OMS/ONU), la proteína, la porción de cada plato (de 3/4 a 1 y 1/2) y los suplementos, y ordena los platos. Los criterios que no vienen de una norma están marcados como propios en el código y en `/fuentes`.

Si la persona marca embarazo, lactancia o una condición médica, no se calculan metas ni suplementos y no se recomienda pescado crudo. Solo para mayores de edad. Un nutricionista debe validar estas reglas antes de publicar.

## Fotos

Las fotos están en `apps/ecommerce/public/platos`: `<slug>.webp` (800 px) y `<slug>-mini.webp` (320 px). Vienen de Wikimedia Commons. Varias licencias obligan a citar al autor: si cambias una foto, actualiza `apps/ecommerce/src/credits.json`, que alimenta `/creditos`. Si agregas un plato, suma su foto a `apps/pwa/public/sw.js` para que se vea sin conexión.

## Datos de la persona y calendario

No hay contraseña ni correo. Al guardar sus datos, la persona queda unida a ese navegador con una cookie que dura un año. La web y la app comparten el perfil solo en el mismo navegador: en otro equipo, o si borra las cookies, empieza de nuevo. Desde Perfil puede borrar todo.

El calendario marca cada día que abre la web o la app, con la hora de Lima. Peso, talla y la casilla médica son datos de salud: publica siempre con HTTPS y con tu política de privacidad.

## Base de datos

Define `DATABASE_URL`, o bien `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`. Las tablas `molly_profiles`, `molly_profile_sessions`, `molly_profile_visits` y `molly_profile_picks` se crean solas.

Sin esas variables, el servidor trabaja en memoria con 24 personas de ejemplo en el panel, y los perfiles se pierden al reiniciar.

## Acceso de administrador

`/admin` pide la contraseña definida en `ADMIN_PASSWORD`. Usa una larga y única.

- **En local**, sin esa variable, el servidor genera una contraseña temporal en cada arranque y la muestra en la consola.
- **En producción** (`NODE_ENV=production`, como en la imagen Docker) es obligatoria: sin ella el acceso queda cerrado.

La sesión de administrador dura 12 horas y se cierra al reiniciar el servidor. Tras 5 intentos fallidos, esa IP espera 15 minutos. Publica siempre con HTTPS.

| Acceso | Rutas |
|---|---|
| Público | `GET /api/health`, `GET /api/me` (vacío sin perfil), `POST /api/me` |
| Con perfil | `PATCH` y `DELETE /api/me`, `PUT` y `DELETE /api/me/picks/:slug` |
| Administrador | `GET /api/stats`, `GET /api/debug-network` |
