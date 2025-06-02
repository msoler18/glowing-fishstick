// src/pages/AllProductsPage.jsx

import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import { useLocation, useNavigate } from 'react-router-dom';

import ProductCard    from '../components/ProductCard';
import CategoryHeader from '../components/CategoryHeader';
import FilterSidebar  from '../components/FilterSidebar';
import FilterModal    from '../components/FilterModal';
import '../styles/pages/AllProductsPage.scss';

const API_URL = process.env.REACT_APP_API_URL;

const AllProductsPage = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const query     = new URLSearchParams(search);
  const initialPageFromQuery = parseInt(query.get('page'), 10) || 1;

  const [allProducts, setAllProducts] = useState([]);  
  const [products, setProducts]       = useState([]); 
  const [page, setPage]               = useState(initialPageFromQuery);
  const [hasMore, setHasMore]         = useState(true);
  const [totalCount, setTotalCount]   = useState(0);

  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 1000000,
    variations: []
  });
  const [showModal, setShowModal] = useState(false);

  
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

  return (
    <div className="AllProductsPage container">
      <CategoryHeader
        title="Todos los productos"
        subtitle="Descubre nuestra selección..."
      />

      {/* Botón móvil para filtros */}
      <button
        className="AllProductsPage__mobile-filter-btn"
        onClick={() => setShowModal(true)}
      >
        Filtrar
      </button>
      <FilterModal
        show={showModal}
        onClose={() => setShowModal(false)}
        initial={{ ...filters, allProducts }}
        onApply={setFilters}
      />

      <div className="row">
        {/* Sidebar desktop */}
        <div className="col-3 AllProductsPage__sidebar">
          <FilterSidebar
            initial={{ ...filters, allProducts }}
            onChange={setFilters}
          />
        </div>

        <div className="col-9 AllProductsPage__content">
          {(filters.minPrice > 0 ||
            filters.maxPrice < 1000000 ||
            filters.variations.length > 0
          ) && (
            <div className="AllProductsPage__status">
              {totalCount} productos encontrados
            </div>
          )}

          <InfiniteScroll
            dataLength={products.length}
            next={() => fetchProducts(page, filters)}
            hasMore={hasMore}
            loader={<h4 className="Pagination__status">Cargando...</h4>}
            endMessage={
              <p className="Pagination__status">
                No hay productos disponibles.
              </p>
            }
          >
            <div className="row">
              {products.map((p, index) => {
                if (index + 1 === products.length) {
                  return (
                    <div
                      ref={lastProductRef}
                      key={p.id}
                      className="col-12 col-md-4 mb-4"
                    >
                      <ProductCard product={p} />
                    </div>
                  );
                } else {
                  return (
                    <div key={p.id} className="col-12 col-md-4 mb-4">
                      <ProductCard product={p} />
                    </div>
                  );
                }
              })}
            </div>
          </InfiniteScroll>
        </div>
      </div>
    </div>
  );
};

export default AllProductsPage;
