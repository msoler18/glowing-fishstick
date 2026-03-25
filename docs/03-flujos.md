# Flujos principales (frontend)

## Navegación del catálogo

```mermaid
flowchart LR
  H[Home] --> C[Categorías]
  C --> CP[Productos por categoría]
  CP --> P[Ficha producto slug]
  AP[Todos los productos] --> P
```

- `CategoriesPage` obtiene el árbol con `GET {API_URL}/categories`.
- `CategoryProductsPage` y `AllProductsPage` consumen endpoints de listado con paginación y filtros según query params.
- `ProductPage` usa `GET {API_URL}/products/:slug` (con token si el backend lo exige en esa ruta).

## Flujo admin: sincronización

```mermaid
sequenceDiagram
  participant U as Usuario admin
  participant SP as SyncPage
  participant AX as axios
  participant API as Backend REST
  participant SK as socket.io-client
  participant IO as Socket.io servidor

  U->>SP: Elegir bodega y sincronizar
  SP->>AX: POST /admin/sync/:provider + Bearer
  API-->>SP: 202 Accepted
  SP->>SK: ya conectado; escucha log / summary
  IO-->>SK: eventos log
  IO-->>SK: event summary
  SP->>U: LogViewer + SyncSummary
```

- Si `REACT_APP_API_URL` / `SOCKET_URL` no están definidos, la página muestra error de configuración.
- Path del socket: `/socket.io` (default), transportes `websocket` y `polling`.

## Flujo admin: mapeo de categorías

1. Cargar taxonomía del sitio: `GET /admin/products/taxonomies`.
2. Cargar mapeos: `GET /admin/category-mappings?provider=...`.
3. Crear fila: `POST /admin/category-mappings` con `provider`, `providerCategoryKey`, `targetCategoryId`, `targetSubcategoryId` opcional.
4. Editar: `PUT /admin/category-mappings/:id`.
5. Eliminar: `DELETE /admin/category-mappings/:id`.

Tras mapear en BD, la **siguiente sincronización** del proveedor aplicará las nuevas relaciones (ver backend `06-mapeo-categorias.md`).

## Flujo admin: productos y reglas

- Listados y búsqueda contra `/admin/products`, `/admin/products/search`, `/admin/products/filter-options`.
- Reglas de precio: `GET/POST` en `/admin/pricing-rules` con payload según `AdminPricingRulesPage.js`.

## Cotización / formularios

Los formularios públicos publican al backend en las rutas definidas en los componentes correspondientes (por ejemplo cotización); revisar el archivo de la página o componente para el path exacto y el shape del body.
