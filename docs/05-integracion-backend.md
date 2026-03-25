# Integración con el backend

Convención: `API_URL = process.env.REACT_APP_API_URL`. La mayoría de los archivos **no** añaden `/api` otra vez si ya está en la variable; revisa el valor que uses en `.env` para que coincida con el montaje en `backend/app.js` (`/api/products`, `/api/admin`, etc.).

## Endpoints usados (resumen)

| Área | Método y ruta (relativo a API_URL) | Archivos típicos |
|------|-----------------------------------|------------------|
| Categorías públicas | `GET /categories` | `CategoriesPage.js` |
| Productos listado | `GET /products/all` | `AllProductsPage.js` |
| Producto por slug | `GET /products/:slug` | `ProductPage.js` |
| Login admin | `POST /admin/login` | `LoginPage.js`, `useAuth.js` |
| Sync | `POST /admin/sync/:provider` | `SyncPage.js` |
| Productos admin | `GET /admin/products`, search, filter-options, `DELETE /admin/products/:id` | `AdminProductsPage.js` |
| Taxonomías (mapeo) | `GET /admin/products/taxonomies` | `AdminCategoryMappingsPage.js` |
| Mapeo categorías | `GET/POST/PUT/DELETE /admin/category-mappings` | `AdminCategoryMappingsPage.js` |
| Reglas de precio | `GET/POST /admin/pricing-rules` | `AdminPricingRulesPage.js` |
| Auth cliente | `POST /auth/login` | `authService.js` |

Si alguna ruta devuelve 401, revisar que el header sea `Authorization: Bearer <admToken>` y que el token no haya expirado (JWT 1h en backend).

## Socket.io

- Cliente: `SyncPage.js` — `io(SOCKET_URL, { path: '/socket.io', transports: ['websocket', 'polling'] })`.
- Eventos escuchados: `log`, `summary`, `connect`, `disconnect`, `connect_error`.
- El servidor emite `log` con payload `{ provider, message, level, timestamp }` y `summary` al finalizar el adapter.

## Proveedores de sync (valores de `:provider`)

Alineados con `SyncControls.js` y el orquestador del backend:

`cdo`, `promoopcion`, `marpico`, `shopify`, `catalogos`

## Mapeo de categorías — vista frontend

La pantalla **Admin → Mapeo de categorías** no llama a las APIs de las bodegas directamente. Solo habla con el backend:

1. **Taxonomía del sitio** para desplegables (categoría / subcategoría).
2. **CRUD de `category_mappings`** para guardar la traducción bodega → sitio.

Después, el **backend** durante la sync:

- Registra nombres de categoría vistos (`providerCategoryKey` con `targetCategoryId` null si son nuevos).
- Aplica JSON + BD al asociar productos (prioridad BD sobre JSON).

Documentación completa del comportamiento servidor:  
`backend/en-stock-backend/docs/06-mapeo-categorias.md`

## APIs de bodegas (Marpico, PromoOpción, etc.)

El frontend **no** implementa esas integraciones. Solo dispara la sync y muestra logs. Detalle técnico (URLs, auth, formatos):  
`backend/en-stock-backend/docs/05-apis-bodegas.md`

## Imágenes de producto

El backend guarda en BD una lista de nombres de archivo; el frontend construye URLs absolutas con `REACT_APP_S3_BASE_URL` + nombre (ver `ProductPage.js` y componentes afines).
