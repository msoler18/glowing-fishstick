# Arquitectura del frontend

## Stack

| Capa | Tecnología |
|------|------------|
| UI | React 19 |
| Enrutamiento | react-router-dom 6 |
| HTTP | axios |
| Tiempo real (sync) | socket.io-client 4 |
| Estilos | SCSS (`src/styles/`), Bootstrap Grid |
| Carrusel | react-slick + slick-carousel |
| Build | Webpack 5, Babel, dotenv-webpack |

## Diagrama de capas

```mermaid
flowchart TB
  subgraph browser [Navegador]
    PAGES[Pages]
    COMP[Components]
    CTX[CartContext]
    PAGES --> COMP
    PAGES --> CTX
  end

  subgraph data [Datos]
    API[REST REACT_APP_API_URL]
    WS[Socket.io REACT_APP_SOCKET_URL]
  end

  PAGES --> API
  PAGES --> WS
```

## Enrutamiento

Definido en `src/App.js`:

- **Público**: `/`, `/categorias`, `/categorias/:categoryName`, `/categorias/:categoryName/:subcategoryName`, `/productos/todos`, `/productos/:slug`
- **Login admin**: ruta dedicada (no enlazada desde el header público)
- **Admin** (anidadas bajo `AdminProtectedRoute`): `/admin/sync`, `/admin/products`, `/admin/products/new`, `/admin/products/edit/:id`, `/admin/pricing-rules`, `/admin/category-mappings`
- **404**: `*` → `NotFound`

`AdminProtectedRoute` comprueba `admToken` y redirige al login si falta.

## Estado local vs global

- **Carrito**: `CartProvider` en `context/CartContext.js`.
- Resto: estado con `useState` / `useEffect` en páginas; no hay Redux en el árbol actual.

## Estilos

- Variables y mixins SCSS en `src/styles/variables` y `mixins`.
- Una hoja principal `main.scss` importada desde `index.js`.
- Estilos por página en `styles/pages/`; por componente en `styles/components/`.

## Variables de entorno en build

`dotenv-webpack` inyecta prefijo `REACT_APP_*` desde `.env` en tiempo de compilación. Cambiar `.env` requiere **reiniciar** `npm run dev` o **reconstruir** para producción.

## Integración con assets

- Imágenes estáticas vía webpack (`asset/resource`) o carpeta `public/`.
- `CopyWebpackPlugin` copia `robots.txt` y `sitemap.xml` a `dist/`.
