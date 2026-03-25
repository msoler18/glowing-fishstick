# Despliegue del frontend

## Archivo de entorno

La plantilla **[`.env.example`](../.env.example)** lista todas las variables `REACT_APP_*` usadas en el código. Cópiala antes de desarrollar o desplegar:

```bash
cp .env.example .env
```

Ver también la sección **Variables de entorno** en el [README principal](../README.md).

## Build

```bash
npm run build
```

Genera `dist/` con JS/CSS hasheados en producción y source maps.

## Servir estáticos

```bash
npm start
```

Ejecuta `serve -s dist` (SPA: fallback a `index.html` para rutas cliente).

## Heroku

El `package.json` define `heroku-postbuild`: `npm run build`. Configura el buildpack de Node y asegura que las variables `REACT_APP_*` estén definidas **antes del build** (Heroku las inyecta en el entorno de compilación).

## Variables de entorno (detalle)

Archivo local: `.env` en la raíz del frontend (misma carpeta que `webpack.config.js`), normalmente creado desde `.env.example`.

| Variable | Uso |
|----------|-----|
| `REACT_APP_API_URL` | Base de la API (incluir `/api` si el backend monta las rutas bajo ese prefijo, p. ej. `https://api.ejemplo.com/api`) |
| `REACT_APP_SOCKET_URL` | Origen del Socket.io si difiere del API (mismo host/puerto en muchos despliegues) |
| `REACT_APP_S3_BASE_URL` | Prefijo público de imágenes |
| `REACT_APP_SITE_URL` | URL canónica del sitio para meta tags |
| `REACT_APP_USER` / `REACT_APP_PASS` | Solo si el flujo de login de cliente las usa (ver `authService.js`) |

**Importante**: cualquier variable nueva debe llamarse `REACT_APP_ALGO` para que webpack la exponga al bundle.

## CORS y URLs

El backend usa CORS amplio; el origen del frontend debe poder llamar al dominio del API. Para Socket.io, el backend permite orígenes configurados (`FRONTEND_URL`, localhost, y patrón Heroku en `app.js`).

## Puerto de desarrollo

Por defecto **2000** en `webpack.config.js` (`devServer.port`). El backend suele usar **3000** en local: configura `REACT_APP_API_URL=http://localhost:3000/api` según corresponda.

## Checklist post-deploy

1. Abrir home y una ficha de producto; verificar que las imágenes cargan (`REACT_APP_S3_BASE_URL`).
2. Login admin y una acción que llame al API (listado de productos).
3. Probar sync en entorno de staging primero (carga larga + muchos logs).
