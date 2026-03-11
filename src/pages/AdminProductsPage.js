import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ProductSearchForm from '../components/ProductSearchForm';
import '../styles/pages/AdminProductsPage.scss';

const API_URL = process.env.REACT_APP_API_URL;

/**
 * AdminProductsPage component for managing products in admin panel
 * Provides product listing, search, filtering, and CRUD operations
 * @author msoler18
 */
const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchFilters, setSearchFilters] = useState({
    search: '',
    warehouse: '',
    category: ''
  });
  const [availableWarehouses, setAvailableWarehouses] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
  });
  const [isSearching, setIsSearching] = useState(false);

  const searchTimeoutRef = useRef(null);

  /**
   * Fetch products from the standard endpoint
   * @param {number} page - Page number to fetch
   */
  const fetchProducts = async (page = 1) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/products`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit: 40 },
      });
      
      const { products, totalPages, currentPage, totalCount } = response.data;
      setProducts(products);
      setPagination({ totalPages, currentPage, totalCount });
    } catch (err) {
      setError('Error al cargar los productos. Por favor, intente de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Search products using the search endpoint with filters
   * @param {number} page - Page number to fetch
   * @param {Object} filters - Search filters to apply
   */
  const searchProducts = async (page = 1, filters = {}) => {
    setLoading(true);
    setIsSearching(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/products/search`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { page, limit: 40, ...filters },
      });
      
      const { products, totalPages, currentPage, totalCount } = response.data;
      setProducts(products);
      setPagination({ totalPages, currentPage, totalCount });
    } catch (err) {
      setError('Error al buscar productos. Por favor, intente de nuevo.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch available filter options from the backend
   */
  const fetchFilterOptions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/admin/products/filter-options`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAvailableWarehouses(response.data.warehouses);
      setAvailableCategories(response.data.categories);
    } catch (err) {
      console.error('Error fetching filter options:', err);
    }
  };

  /**
   * Handle search form changes with debouncing
   * @param {Object} filters - New filter values
   */
  const handleSearch = useCallback((filters) => {
    setSearchFilters(filters);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    const hasFilters = filters.search || filters.warehouse || filters.category;
    if (!hasFilters) {
      setIsSearching(false);
      fetchProducts(1);
      return;
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      searchProducts(1, filters);
    }, 300);
  }, []);

  /**
   * Handle pagination changes
   * @param {number} newPage - New page number
   */
  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= pagination.totalPages) {
      if (isSearching) {
        searchProducts(newPage, searchFilters);
      } else {
        fetchProducts(newPage);
      }
    }
  };

  /**
   * Handle product deletion
   * @param {number} productId - ID of product to delete
   * @param {string} productTitle - Title of product to delete
   */
  const handleDelete = async (productId, productTitle) => {
    const isConfirmed = window.confirm(`¿Estás seguro de que quieres eliminar el producto "${productTitle}"? Esta acción no se puede deshacer.`);

    if (isConfirmed) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/admin/products/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        alert(`Producto "${productTitle}" eliminado exitosamente.`);
        if (isSearching) {
          searchProducts(pagination.currentPage, searchFilters);
        } else {
          fetchProducts(pagination.currentPage);
        }
      } catch (err) {
        alert('Error al eliminar el producto. Por favor, revisa la consola.');
        console.error('Error deleting product:', err);
      }
    }
  };

  const searchFormProps = useMemo(() => ({
    onSearch: handleSearch,
    filters: searchFilters,
    warehouses: availableWarehouses,
    categories: availableCategories
  }), [handleSearch, searchFilters, availableWarehouses, availableCategories]);

  useEffect(() => {
    fetchProducts(1);
    fetchFilterOptions();
  }, []);

  if (loading) return <div className="container">Cargando productos...</div>;
  if (error) return <div className="container alert alert-danger">{error}</div>;

  return (
    <div className="admin-products-page container">
      <header className="admin-products-page__header">
        <h1>Gestión de Productos ({pagination.totalCount})</h1>
        <div className="actions-group">
          <Link to="/admin/category-mappings" className="btn btn-secondary me-2">Mapeo categorías</Link>
          <Link to="/admin/pricing-rules" className="btn btn-secondary">
            Reglas de Precios
          </Link>
          <Link to="/admin/products/new" className="btn btn-primary">
            Crear Nuevo Producto
          </Link>
        </div>
      </header>

      <ProductSearchForm {...searchFormProps} />

      <div className="table-responsive">
        <table className="admin-products-page__table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Título</th>
              <th>Referencia</th>
              <th>Proveedor</th>
              <th>Categorías</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>
                  <a href={`/productos/${product.slug}`} target="_blank" rel="noopener noreferrer">
                    {product.title}
                  </a>
                </td>
                <td>{product.reference}</td>
                <td>{product.warehouse}</td>
                <td>
                  {product.Categories.map(cat => cat.name).join(', ')}
                </td>
                <td className="actions-cell">
                  <Link to={`/admin/products/edit/${product.id}`} className="btn btn-sm btn-warning">
                    Editar
                  </Link>
                  <button 
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(product.id, product.title)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <nav className="admin-products-page__pagination">
        <button
          onClick={() => handlePageChange(pagination.currentPage - 1)}
          disabled={pagination.currentPage === 1}
        >
          &laquo; Anterior
        </button>
        <span>
          Página {pagination.currentPage} de {pagination.totalPages}
        </span>
        <button
          onClick={() => handlePageChange(pagination.currentPage + 1)}
          disabled={pagination.currentPage === pagination.totalPages}
        >
          Siguiente &raquo;
        </button>
      </nav>
    </div>
  );
};

export default AdminProductsPage;