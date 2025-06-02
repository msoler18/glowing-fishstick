// src/pages/CategoryProductsPage.jsx

import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import Seo from '../components/Seo';
import CategoryHeader from '../components/CategoryHeader';
import CategoryTags from '../components/CategoryTags';
import SortDropdown from '../components/SortDropdown';
import ProductCard from '../components/ProductCard';
import { getCategorySeoInfo, generateCategoryBreadcrumbs } from '../utils/categorySeoData';
import { generateFullProductPageSchema } from '../utils/schemaGenerators';
import '../styles/pages/CategoryProductsPage.scss';

const API_URL = process.env.REACT_APP_API_URL;
const SITE_URL = process.env.REACT_APP_SITE_URL || 'https://www.promocionalesenstock.com';

const CategoryProductsPage = () => {
  const { categoryName, subcategoryName } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();
  const query = new URLSearchParams(search);

  // 1) Leemos el valor inicial de ?page= o asumimos 1
  const initialPageFromQuery = parseInt(query.get('page'), 10) || 1;

  // ──────────────────────────────────────────────────────────────────────────
  // Estados de datos y paginación
  // ──────────────────────────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);   // Lista acumulada de productos
  const [page, setPage] = useState(initialPageFromQuery);
  const [hasMore, setHasMore] = useState(true);
  const [sortOrder, setSortOrder] = useState('');
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // ──────────────────────────────────────────────────────────────────────────
  // 2) Cada vez que cambian category/subcategory o el orden de sort
  //    reseteamos la lista y arrancamos en página 1
  // ──────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
    setTotalCount(0);

    // Actualizamos la query string a page=1
    const basePath = subcategoryName
      ? `/categorias/${categoryName}/${subcategoryName}`
      : `/categorias/${categoryName}`;
    navigate(`${basePath}?page=1`, { replace: true });

    // Disparamos el primer fetch
    fetchProducts(1, sortOrder);
  }, [categoryName, subcategoryName, sortOrder]);

  // ──────────────────────────────────────────────────────────────────────────
  // Observer para infinite scroll (último producto en pantalla)
  // ──────────────────────────────────────────────────────────────────────────
  const observer = useRef();
  const lastRef = useCallback(node => {
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      // Cuando entre el último nodo en vista y haya más páginas:
      if (entries[0].isIntersecting && hasMore && !loading) {
        fetchProducts(page, sortOrder);
      }
    });
    if (node) observer.current.observe(node);
  }, [hasMore, page, sortOrder, loading]);

  // ──────────────────────────────────────────────────────────────────────────
  // fetchProducts: solicita la página `pageNumber` al backend y actualiza URL
  // ──────────────────────────────────────────────────────────────────────────
  const fetchProducts = async (pageNumber, order = '') => {
    if (loading) return;
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      // Construimos el endpoint sin query en la URL (la query la pasamos por params):
      const baseEndpoint = subcategoryName
        ? `${API_URL}/categories/${categoryName}/${subcategoryName}/products`
        : `${API_URL}/categories/${categoryName}/products`;

      const response = await axios.get(baseEndpoint, {
        headers: { authorization: token },
        params: {
          page: pageNumber,
          limit: 12,
          order
        }
      });

      const { products: newProducts, totalPages, totalCount: total } = response.data;
      const validProducts = newProducts.filter(
        p => p && p.reference && p.title
      );

      // Acumulamos la página actual
      setProducts(prev => [...prev, ...validProducts]);
      setHasMore(pageNumber < totalPages);
      setPage(pageNumber + 1);
      setTotalCount(total || validProducts.length);

      // Actualizamos la query string en la barra de direcciones
      const basePath = subcategoryName
        ? `/categorias/${categoryName}/${subcategoryName}`
        : `/categorias/${categoryName}`;
      navigate(`${basePath}?page=${pageNumber}`, { replace: true });

    } catch (error) {
      console.error('Error fetching category products:', error);
    } finally {
      setLoading(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  // Handler para cuando cambia el sort order (desde SortDropdown)
  // ──────────────────────────────────────────────────────────────────────────
  const handleSortChange = (order) => {
    setSortOrder(order);
  };

  // ──────────────────────────────────────────────────────────────────────────
  // Obtener título dinámico de la página (nombre de category/subcategory)
  // ──────────────────────────────────────────────────────────────────────────
  const getPageTitle = () => {
    if (products.length > 0) {
      const firstProduct = products[0];
      if (subcategoryName) {
        return firstProduct.Subcategories?.[0]?.name || subcategoryName.replace(/-/g, ' ');
      }
      return firstProduct.Categories?.[0]?.name || categoryName.replace(/-/g, ' ');
    }
    return (subcategoryName || categoryName).replace(/-/g, ' ');
  };

  // ──────────────────────────────────────────────────────────────────────────
  // Para agrupar productos en filas de 4 (grilla)
  // ──────────────────────────────────────────────────────────────────────────
  const chunkArray = (arr, size) => {
    const result = [];
    for (let i = 0; i < arr.length; i += size) {
      result.push(arr.slice(i, i + size));
    }
    return result;
  };

  const filteredProducts = products.filter(
    p => p && p.reference && p.title
  );
  const productChunks = chunkArray(filteredProducts, 4);

  // ──────────────────────────────────────────────────────────────────────────
  // === CONFIGURACIÓN SEO MEJORADA ===
  // ──────────────────────────────────────────────────────────────────────────
  const currentPage = Math.max(initialPageFromQuery, page - 1);
  const totalPages = Math.ceil(totalCount / 12) || 1;
  
  // Obtener información SEO de la categoría desde el utility
  const seoInfo = getCategorySeoInfo(categoryName, subcategoryName);
  
  // Títulos y descripciones optimizados
  const pageTitle = currentPage === 1 
    ? `${seoInfo.title} | Promocionales en Stock`
    : `${seoInfo.title} - Página ${currentPage} de ${totalPages} | Promocionales en Stock`;
    
  const pageDescription = currentPage === 1
    ? seoInfo.description
    : `${seoInfo.description} Página ${currentPage} de ${totalPages}. ${totalCount} productos disponibles.`;

  // URLs canónicas
  const canonical = subcategoryName
    ? `/categorias/${categoryName}/${subcategoryName}?page=${currentPage}`
    : `/categorias/${categoryName}?page=${currentPage}`;
    
  const prevPageUrl = currentPage > 1
    ? (subcategoryName 
        ? `/categorias/${categoryName}/${subcategoryName}?page=${currentPage - 1}`
        : `/categorias/${categoryName}?page=${currentPage - 1}`)
    : null;
    
  const nextPageUrl = currentPage < totalPages
    ? (subcategoryName
        ? `/categorias/${categoryName}/${subcategoryName}?page=${currentPage + 1}`
        : `/categorias/${categoryName}?page=${currentPage + 1}`)
    : null;

  // Imagen OG (podrías tener una imagen específica por categoría)
  const ogImage = `/images/categorias/${seoInfo.slug}.jpg`;

  // Breadcrumbs usando el utility
  const breadcrumbs = generateCategoryBreadcrumbs(categoryName, subcategoryName);

  // Schema.org completo
  const jsonLdSchema = generateFullProductPageSchema({
    products: filteredProducts,
    currentPage,
    totalCount,
    pageSize: 12,
    pageUrl: canonical,
    pageTitle: seoInfo.h1 || getPageTitle(),
    pageDescription,
    breadcrumbs
  });

  // Meta tags adicionales
  const additionalMetaTags = [
    { name: 'robots', content: 'index,follow,max-image-preview:large' },
    { name: 'keywords', content: seoInfo.keywords },
    { name: 'author', content: 'Promocionales en Stock' },
    { name: 'geo.region', content: 'CO-DC' },
    { name: 'geo.placename', content: 'Bogotá' },
    { name: 'rating', content: 'general' },
    { name: 'distribution', content: 'global' },
    { name: 'revisit-after', content: '7 days' }
  ];

  return (
    <div className="CategoryProductsPage container">
      {/* == SEO Component con toda la configuración == */}
      <Seo
        title={pageTitle}
        description={pageDescription}
        canonicalUrl={canonical}
        prevPageUrl={prevPageUrl}
        nextPageUrl={nextPageUrl}
        ogImage={ogImage}
        ogType="website"
        jsonLd={jsonLdSchema}
        additionalMeta={additionalMetaTags}
        siteUrl={SITE_URL}
      />

      {/* Microdata adicional para respaldo */}
      <div 
        itemScope 
        itemType="https://schema.org/CollectionPage" 
        style={{ display: 'none' }}
        aria-hidden="true"
      >
        <meta itemProp="name" content={seoInfo.h1 || getPageTitle()} />
        <meta itemProp="description" content={pageDescription} />
        <meta itemProp="url" content={`${SITE_URL}${canonical}`} />
        <meta itemProp="numberOfItems" content={totalCount} />
      </div>

      <CategoryHeader
        title={seoInfo.h1 || getPageTitle()}
        subtitle={seoInfo.shortDescription || "Descubre nuestra selección de productos cuidadosamente elegidos para brindarte la mejor combinación de funcionalidad y estilo..."}
      />
      
      <CategoryTags />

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

      <div className="CategoryProductsPage__sortbar">
        {/* Contador de resultados */}
        <div className="results-count">
          {totalCount > 0 && (
            <span>{totalCount} productos encontrados</span>
          )}
          {currentPage > 1 && (
            <span> - Página {currentPage} de {totalPages}</span>
          )}
        </div>
        <SortDropdown onChange={handleSortChange} />
      </div>

      <div className="CategoryProductsPage__results row">
        <div className="col-12">
          <InfiniteScroll
            dataLength={filteredProducts.length}
            next={() => fetchProducts(page, sortOrder)}
            hasMore={hasMore}
            loader={
              <div className="Pagination__status" aria-live="polite">
                <span className="spinner" aria-hidden="true"></span>
                Cargando más productos...
              </div>
            }
            endMessage={
              <p className="Pagination__status" role="status">
                {filteredProducts.length === 0
                  ? 'No hay productos disponibles en esta categoría.'
                  : 'Has visto todos los productos de esta categoría.'}
              </p>
            }
          >
            {productChunks.map((chunk, chunkIndex) => (
              <div key={chunkIndex} className="products-row">
                <div className="row">
                  {chunk.map((product, index) => {
                    const isLast = (chunkIndex * 4 + index + 1) === filteredProducts.length;
                    const productPosition = index + 1 + (currentPage - 1) * 12;
                    
                    return (
                      <div
                        key={`${product.id}-${index}`}
                        ref={isLast ? lastRef : null}
                        className="col-12 col-md-3 mb-4"
                        role="listitem"
                        aria-posinset={productPosition}
                        aria-setsize={totalCount}
                      >
                        <ProductCard 
                          product={product}
                          loading="lazy"
                          priority={index < 4 ? 'high' : 'low'}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </InfiniteScroll>
        </div>
      </div>
    </div>
  );
};

export default CategoryProductsPage;