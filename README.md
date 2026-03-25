# En Stock — Frontend

Aplicación **React 19** con **React Router 6** y **Webpack 5**: catálogo público (Promocionales en Stock) y panel de administración (sync, productos, reglas de precio, mapeo de categorías).

## Requisitos

- **Node.js** 22.x o compatible con el rango en `package.json` (`>=22 <25`)
- **npm** 10+

## Variables de entorno

En la raíz del frontend existe **[`.env.example`](.env.example)** con las variables `REACT_APP_*` que usa Webpack (`dotenv-webpack`).

1. Copia el ejemplo y edítalo:
   ```bash
   cp .env.example .env
   ```
2. **Importante**: `REACT_APP_API_URL` debe coincidir con cómo monta rutas el backend (incluir `/api`, p. ej. `http://localhost:3000/api`).
3. Cualquier cambio en `.env` exige **reiniciar** el servidor de desarrollo o **volver a compilar** para producción.

Resumen de claves:

| Variable | Uso |
|----------|-----|
| `REACT_APP_API_URL` | Base REST del backend (con `/api`) |
| `REACT_APP_SOCKET_URL` | Opcional; Socket.io para la pantalla de sync (por defecto = API) |
| `REACT_APP_S3_BASE_URL` | Origen público de imágenes de producto |
| `REACT_APP_SITE_URL` | URL canónica del sitio (SEO) |
| `REACT_APP_USER` / `REACT_APP_PASS` | Opcional; solo si usas el flujo de `authService.js` |

## Puesta en marcha

```bash
cd frontend/frontend-enstock-latest
npm install
cp .env.example .env   # y edita .env
```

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
