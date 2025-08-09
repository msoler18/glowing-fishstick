import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import '../styles/pages/AdminProductsPage.scss'; 

const API_URL = process.env.REACT_APP_API_URL;

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
  });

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

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const handlePageChange = (newPage) => {
    if (newPage > 0 && newPage <= pagination.totalPages) {
      fetchProducts(newPage);
    }
  };

    const handleDelete = async (productId, productTitle) => {
    const isConfirmed = window.confirm(`¿Estás seguro de que quieres eliminar el producto "${productTitle}"? Esta acción no se puede deshacer.`);

    if (isConfirmed) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${API_URL}/admin/products/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        alert(`Producto "${productTitle}" eliminado exitosamente.`);
        fetchProducts(pagination.currentPage);

      } catch (err) {
        alert('Error al eliminar el producto. Por favor, revisa la consola.');
        console.error('Error deleting product:', err);
      }
    }
  };


  if (loading) return <div className="container">Cargando productos...</div>;
  if (error) return <div className="container alert alert-danger">{error}</div>;

  return (
    <div className="admin-products-page container">
      <header className="admin-products-page__header">
        <h1>Gestión de Productos ({pagination.totalCount})</h1>
         <div className="actions-group">
            <Link to="/admin/pricing-rules" className="btn btn-secondary">
                Reglas de Precios
            </Link>
            <Link to="/admin/products/new" className="btn btn-primary">
                Crear Nuevo Producto
            </Link>
        </div>
      </header>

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