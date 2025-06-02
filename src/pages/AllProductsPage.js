import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useLocation, useNavigate } from 'react-router-dom';

import Seo from '../components/Seo';
import ProductCard from '../components/ProductCard';
import CategoryHeader from '../components/CategoryHeader';
import FilterSidebar from '../components/FilterSidebar';
import FilterModal from '../components/FilterModal';
import { generateFullProductPageSchema } from '../utils/schemaGenerators';
import '../styles/pages/AllProductsPage.scss';

const API_URL = process.env.REACT_APP_API_URL;
const SITE_URL = process.env.REACT_APP_SITE_URL || 'https://www.promocionalesenstock.com';

const AllProductsPage = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const query = new URLSearchParams(search);
  const initialPageFromQuery = parseInt(query.get('page'), 10) || 1;

  const [allProducts, setAllProducts] = useState([]);  
  const [products, setProducts] = useState([]); 
  const [page, setPage] = useState(initialPageFromQuery);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 1000000,
    variations: []
  });
  const [showModal, setShowModal] = useState(false);

  // Traer todos los productos para filtros
  useEffect(() => {
    axios.get(`${API_URL}/products/all`, {
      headers: { authorization: localStorage.getItem('token') },
      params: { page: 1, limit: 1000 }
    })
    .then(({ data }) => {
      setAllProducts(data.products);
    })
    .catch(err => {
      console.error('Error fetching all products for filters:', err);
    });
  }, []);

  useEffect(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
    navigate(`/productos/todos?page=1`, { replace: true });
    fetchProducts(1, filters);
  }, [filters]);

  const observer = useRef();
  const lastProductRef = useCallback(node => {
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchProducts(page, filters);
      }
    });
    if (node) observer.current.observe(node);
  }, [hasMore, page, filters]);

  const fetchProducts = async (pageNumber, f = filters) => {
    try {
      const response = await axios.get(`${API_URL}/products/all`, {
        headers: { authorization: localStorage.getItem('token') },
        params: {
          page: pageNumber,
          limit: 12,
          priceMin: f.minPrice,
          priceMax: f.maxPrice,
          variations: f.variations.join(',')
        }
      });
      const { products: newProducts, totalPages, totalCount } = response.data;

      setProducts(prev => [...prev, ...newProducts]);
      setTotalCount(totalCount);
      setHasMore(pageNumber < totalPages);

      const nextPage = pageNumber + 1;
      setPage(nextPage);

      navigate(`/productos/todos?page=${pageNumber}`, { replace: true });
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const currentPage = Math.max(initialPageFromQuery, page - 1);
  const totalPages = Math.ceil(totalCount / 12) || 1;
  
  const pageTitle = currentPage === 1 
    ? 'Productos Promocionales Personalizados | Promocionales en Stock Colombia'
    : `Productos Promocionales - Página ${currentPage} de ${totalPages} | Promocionales en Stock`;
    
  const pageDesc = currentPage === 1
    ? 'Catálogo completo de productos promocionales personalizables en Colombia. Llaveros, gorras, bolsas, USB, termos y más. Entrega rápida en Bogotá y todo el país. Precios al por mayor.'
    : `Explora nuestra colección de productos promocionales personalizables. Página ${currentPage} de ${totalPages}. ${totalCount} productos disponibles para personalización con tu logo.`;

  const canonical = `/productos/todos?page=${currentPage}`;
  const prevPageUrl = currentPage > 1 ? `/productos/todos?page=${currentPage - 1}` : null;
  const nextPageUrl = currentPage < totalPages ? `/productos/todos?page=${currentPage + 1}` : null;

  const ogImage = '/assets/categories/BannerPrincipal.jpeg';

  const breadcrumbs = [
    { name: 'Inicio', url: '/' },
    { name: 'Productos', url: '/productos' },
    { name: `Todos los Productos - Página ${currentPage}`, url: canonical }
  ];

  const jsonLdSchema = generateFullProductPageSchema({
    products,
    currentPage,
    totalCount,
    pageSize: 12,
    pageUrl: canonical,
    pageTitle,
    pageDescription: pageDesc,
    breadcrumbs
  });

  const additionalMetaTags = [
    { name: 'robots', content: 'index,follow,max-image-preview:large' },
    { name: 'author', content: 'Promocionales en Stock' },
    { name: 'publisher', content: 'Promocionales en Stock' },
    { name: 'geo.region', content: 'CO-DC' },
    { name: 'geo.placename', content: 'Bogotá' },
    { name: 'geo.position', content: '4.7110;-74.0721' },
    { name: 'ICBM', content: '4.7110, -74.0721' },
    { name: 'keywords', content: 'productos promocionales, personalización, colombia, bogotá, merchandising, regalos corporativos, artículos publicitarios, marketing promocional' },
    { name: 'rating', content: 'general' },
    { name: 'distribution', content: 'global' },
    { name: 'revisit-after', content: '7 days' }
  ];

  return (
    <div className="AllProductsPage container">
      {/* Componente SEO con toda la configuración */}
      <Seo
        title={pageTitle}
        description={pageDesc}
        canonicalUrl={canonical}
        prevPageUrl={prevPageUrl}
        nextPageUrl={nextPageUrl}
        ogImage={ogImage}
        ogType="website"
        jsonLd={jsonLdSchema}
        additionalMeta={additionalMetaTags}
        siteUrl={SITE_URL}
        locale="es_CO"
        siteName="Promocionales en Stock"
      />

      {/* Microdata adicional para respaldo */}
      <div 
        itemScope 
        itemType="https://schema.org/CollectionPage" 
        style={{ display: 'none' }}
        aria-hidden="true"
      >
        <meta itemProp="name" content={pageTitle} />
        <meta itemProp="description" content={pageDesc} />
        <meta itemProp="url" content={`${SITE_URL}${canonical}`} />
        <meta itemProp="numberOfItems" content={totalCount} />
      </div>

      <CategoryHeader
        title="Todos los productos"
        subtitle="Descubre nuestra selección completa de productos promocionales personalizables"
      />

      {/* Breadcrumbs visibles para UX */}
      <nav aria-label="Breadcrumb" className="breadcrumb-nav">
        <ol className="breadcrumb">
          {breadcrumbs.map((crumb, index) => (
            <li key={index} className="breadcrumb-item">
              {index < breadcrumbs.length - 1 ? (
                <a href={crumb.url}>{crumb.name}</a>
              ) : (
                <span aria-current="page">{crumb.name}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Botón móvil para filtros */}
      <button
        className="AllProductsPage__mobile-filter-btn"
        onClick={() => setShowModal(true)}
        aria-label="Abrir filtros"
      >
        Filtrar productos
      </button>
      
      <FilterModal
        show={showModal}
        onClose={() => setShowModal(false)}
        initial={{ ...filters, allProducts }}
        onApply={setFilters}
      />

      <div className="row">
        {/* Sidebar desktop */}
        <aside className="col-3 AllProductsPage__sidebar" role="complementary">
          <FilterSidebar
            initial={{ ...filters, allProducts }}
            onChange={setFilters}
          />
        </aside>

        <main className="col-9 AllProductsPage__content" role="main">
          {/* Estado de filtros activos */}
          {(filters.minPrice > 0 ||
            filters.maxPrice < 1000000 ||
            filters.variations.length > 0
          ) && (
            <div className="AllProductsPage__status" role="status" aria-live="polite">
              <strong>{totalCount} productos encontrados</strong>
              {currentPage > 1 && ` - Página ${currentPage} de ${totalPages}`}
            </div>
          )}

          {/* Grid de productos con infinite scroll */}
          <InfiniteScroll
            dataLength={products.length}
            next={() => fetchProducts(page, filters)}
            hasMore={hasMore}
            loader={
              <div className="Pagination__status" aria-live="polite">
                <span className="spinner" aria-hidden="true"></span>
                Cargando más productos...
              </div>
            }
            endMessage={
              <p className="Pagination__status" role="status">
                {products.length === 0 
                  ? 'No hay productos que coincidan con los filtros seleccionados.'
                  : 'Has visto todos los productos disponibles.'}
              </p>
            }
          >
            <div className="row" role="list">
              {products.map((product, index) => {
                const isLastProduct = index + 1 === products.length;
                const productPosition = index + 1 + (currentPage - 1) * 12;
                
                return (
                  <div
                    ref={isLastProduct ? lastProductRef : null}
                    key={product.id}
                    className="col-12 col-md-4 mb-4"
                    role="listitem"
                    aria-posinset={productPosition}
                    aria-setsize={totalCount}
                  >
                    <ProductCard 
                      product={product}
                      loading="lazy"
                      priority={index < 3 ? 'high' : 'low'}
                    />
                  </div>
                );
              })}
            </div>
          </InfiniteScroll>
        </main>
      </div>
    </div>
  );
};

export default AllProductsPage;