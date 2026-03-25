# Responsabilidades del frontend

## Rol

El frontend es la **interfaz del catálogo** y del **panel administrativo**. No contiene la lógica de sincronización con bodegas ni el acceso directo a PostgreSQL: delega en el backend vía **REST** y **Socket.io** (solo para logs de sync).

## Sitio público

- Home, listado de categorías, productos por categoría/subcategoría, catálogo completo con búsqueda y paginación, ficha de producto.
- SEO con `react-helmet-async` y datos estáticos en `utils/categorySeoData.js`, `utils/schemaGenerators.js`.
- Carrito lateral (`CartContext`) y formularios de cotización donde aplique.
- Consumo de imágenes desde URL base configurable (`REACT_APP_S3_BASE_URL`).

## Panel de administración (rutas bajo `AdminProtectedRoute`)

- **Sincronización** (`/admin/sync`): dispara `POST /api/admin/sync/:provider` y muestra logs en tiempo real por WebSocket.
- **Productos** (`/admin/products`, formulario new/edit): listado, búsqueda, filtros, borrado, altas/edición.
- **Reglas de precio** (`/admin/pricing-rules`): CRUD de reglas por proveedor.
- **Mapeo de categorías** (`/admin/category-mappings`): asignación de categorías de bodega a taxonomía del sitio (ver documentación de integración).

## Autenticación

- **Admin**: login en ruta acotada (definida en `App.js`), token JWT guardado en `localStorage` como `admToken`. Las peticiones admin envían `Authorization: Bearer <token>`.
- **Usuario sitio** (si se usa): `authService.js` y `useAuth.js` contra `/api/auth/login` con variables opcionales `REACT_APP_USER` / `REACT_APP_PASS` según el flujo implementado.

## Fuera de alcance del frontend

- Definición de contratos de APIs externas de bodegas.
- Persistencia de productos, migraciones, S3, reglas de negocio de sync.
- Generación del sitemap dinámico del backend (el frontend puede copiar `public/sitemap.xml` en build; el backend también expone rutas de sitemap según configuración).
