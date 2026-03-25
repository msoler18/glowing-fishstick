# En Stock — Frontend

Aplicación **React 19** con **React Router 6** y **Webpack 5**: catálogo público (Promocionales en Stock) y panel de administración (sync, productos, reglas de precio, mapeo de categorías).

## Requisitos

- **Node.js** 22.x o compatible con el rango en `package.json` (`>=22 <25`)
- **npm** 10+

## Puesta en marcha

```bash
cd frontend/frontend-enstock-latest
npm install
```

Crea un archivo `.env` en esta carpeta (cargado por `dotenv-webpack`). Variables mínimas típicas:

- `REACT_APP_API_URL` — URL base del backend (ej. `http://localhost:3000/api`)
- `REACT_APP_SOCKET_URL` — Opcional; si falta, sync usa la misma base que la API
- `REACT_APP_S3_BASE_URL` — URL pública del bucket o CDN para imágenes de producto
- `REACT_APP_SITE_URL` — URL del sitio para SEO (canonical, Open Graph)

```bash
npm run dev
```

**Webpack dev server** por defecto en el puerto **2000** (`webpack.config.js`).

Build de producción:

```bash
npm run build
```

Salida en `dist/`. En Heroku u otro host estático, `npm start` sirve `dist/` con `serve -s dist`.

## Documentación

Guía detallada en español: **[docs/README.md](docs/README.md)**.

Para **APIs de bodegas** y **mapeo de categorías** a nivel de servidor, ver el backend:

`../../backend/en-stock-backend/docs/` (especialmente `05-apis-bodegas.md` y `06-mapeo-categorias.md`).

## Estructura relevante

- `src/App.js` — Rutas públicas y admin
- `src/pages/` — Pantallas
- `src/components/` — UI reutilizable
- `src/services/` / llamadas axios en páginas — Integración HTTP
- `public/` — `index.html`, favicon, robots, sitemap estático

## Licencia

ISC (ver `package.json`).
