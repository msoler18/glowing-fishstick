import React, { useEffect, useState } from 'react';
import axios from 'axios';
import InfiniteScroll from 'react-infinite-scroll-component';
import ProductCard   from '../components/ProductCard';
import CategoryHeader from '../components/CategoryHeader';
import FilterSidebar from '../components/FilterSidebar';
import FilterModal   from '../components/FilterModal';
import '../styles/pages/AllProductsPage.scss';

const API_URL = process.env.REACT_APP_API_URL;

const AllProductsPage = () => {
  const [allProducts, setAllProducts] = useState([]);     // para poblar opciones de filtro
  const [products, setProducts] = useState([]);           // página actual
  const [page, setPage]       = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // filtros
  const [filters, setFilters] = useState({
    minPrice: 0, maxPrice: 1000000, variations: []
  });
  const [showModal, setShowModal] = useState(false);

  // 1) Cargar sin filtros todas las páginas (sólo al montar) para poblar
  useEffect(() => {
    axios.get(`${API_URL}/products/all`, {
      headers: { authorization: localStorage.getItem('token') },
      params: { page: 1, limit: 1000 }  // límite alto para poblar sidebar
    }).then(({ data }) => {
      setAllProducts(data.products);
    });
  }, []);

  // 2) Cada vez que cambian filtros o page, recargar
  useEffect(() => {
    setProducts([]); setPage(1); setHasMore(true);
    fetchProducts(1, filters);
  }, [filters]);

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
      setProducts((prev) => [...prev, ...newProducts]);
      setTotalCount(totalCount);
      setHasMore(pageNumber < totalPages);
      setPage(pageNumber + 1);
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

      {/* Botón móvil */}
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
          filters.maxPrice < 100000 ||
          filters.variations.length > 0) && (
          <div className="AllProductsPage__status">
            {totalCount} productos encontrados
          </div>
        )}
          <InfiniteScroll
            dataLength={products.length}
            next={() => fetchProducts(page)}
            hasMore={hasMore}
            loader={<h4 className="Pagination__status">Cargando...</h4>}
            endMessage={<p className="Pagination__status">No hay productos disponibles.</p>}
          >
            <div className="row">
              {products.map((p) => (
                <div key={p.id} className="col-12 col-md-4 mb-4">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </InfiniteScroll>
        </div>
      </div>
    </div>
  );
};

export default AllProductsPage;
