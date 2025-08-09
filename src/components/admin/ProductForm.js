// frontend/src/components/admin/ProductForm.js

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import '../../styles/components/ProductForm.scss';

const API_URL = process.env.REACT_APP_API_URL;

const ProductForm = () => {
  const { id } = useParams(); // Para saber si estamos editando (si hay ID) o creando
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  // --- Estados del componente ---
  const [product, setProduct] = useState({
    title: '',
    reference: '',
    description: '',
    price: {},
    variations: {},
    categories: [],
    subcategories: [],
  });
  const [allTaxonomies, setAllTaxonomies] = useState([]);
  const [images, setImages] = useState({ existing: [], new: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // --- Cargar datos para el formulario ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        // 1. Cargar todas las categorías y subcategorías
        const taxResponse = await axios.get(`${API_URL}/admin/products/taxonomies`, { headers });
        setAllTaxonomies(taxResponse.data);

        // 2. Si estamos editando, cargar los datos del producto
        if (isEditing) {
          const prodResponse = await axios.get(`${API_URL}/admin/products/${id}`, { headers });
          const existingProduct = prodResponse.data;
          setProduct({
            title: existingProduct.title || '',
            reference: existingProduct.reference || '',
            description: existingProduct.description || '',
            price: existingProduct.price || {},
            variations: existingProduct.variations || {},
            categories: existingProduct.Categories.map(c => c.id),
            subcategories: existingProduct.Subcategories.map(s => s.id),
          });
          setImages({ existing: existingProduct.image_files || [], new: [] });
        }
      } catch (err) {
        setError('Error al cargar los datos. ' + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isEditing]);

  // --- Manejadores de eventos del formulario ---
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: value }));
  };

  const handleJsonChange = (e, field) => {
    try {
      const parsedJson = JSON.parse(e.target.value);
      setProduct(prev => ({ ...prev, [field]: parsedJson }));
      setError('');
    } catch {
      setError(`El formato del JSON en el campo '${field}' es inválido.`);
    }
  };

  const handleTaxonomyChange = (e, field) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => parseInt(option.value));
    setProduct(prev => ({ ...prev, [field]: selectedOptions }));
  };

  const handleImageChange = (e) => {
    setImages(prev => ({ ...prev, new: [...e.target.files] }));
  };
  
  const removeExistingImage = (imageToRemove) => {
    setImages(prev => ({ ...prev, existing: prev.existing.filter(img => img !== imageToRemove)}));
  };

  // --- Lógica de envío del formulario ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (error.includes('inválido')) return;

    const formData = new FormData();
    // Añadir campos de texto
    formData.append('title', product.title);
    formData.append('reference', product.reference);
    formData.append('description', product.description);

    // Añadir campos JSON como strings
    formData.append('price', JSON.stringify(product.price));
    formData.append('variations', JSON.stringify(product.variations));
    
    // Añadir taxonomías
    formData.append('categories', JSON.stringify(product.categories));
    formData.append('subcategories', JSON.stringify(product.subcategories));
    
    // Añadir imágenes
    images.new.forEach(file => formData.append('images', file));
    if (isEditing) {
      formData.append('existingImages', JSON.stringify(images.existing));
    }

    try {
      const token = localStorage.getItem('token');
      const config = { headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'multipart/form-data' }};

      if (isEditing) {
        await axios.put(`${API_URL}/admin/products/${id}`, formData, config);
        alert('Producto actualizado exitosamente!');
      } else {
        await axios.post(`${API_URL}/admin/products`, formData, config);
        alert('Producto creado exitosamente!');
      }
      navigate('/admin/products');
    } catch (err) {
      setError('Error al guardar el producto. ' + (err.response?.data?.message || err.message));
    }
  };
  
  // --- Renderizado ---
  if (loading) return <div>Cargando formulario...</div>;

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Editar Producto' : 'Crear Nuevo Producto'}</h2>
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="form-group">
        <label>Título</label>
        <input type="text" name="title" value={product.title} onChange={handleInputChange} required />
      </div>

      <div className="form-group">
        <label>Referencia</label>
        <input type="text" name="reference" value={product.reference} onChange={handleInputChange} required />
      </div>

      <div className="form-group">
        <label>Descripción</label>
        <textarea name="description" value={product.description} onChange={handleInputChange}></textarea>
      </div>

      <div className="form-group">
        <label>Precio (JSON)</label>
        <textarea defaultValue={JSON.stringify(product.price, null, 2)} onChange={(e) => handleJsonChange(e, 'price')}></textarea>
      </div>

      <div className="form-group">
        <label>Variaciones (JSON)</label>
        <textarea defaultValue={JSON.stringify(product.variations, null, 2)} onChange={(e) => handleJsonChange(e, 'variations')}></textarea>
      </div>

      <div className="form-group">
        <label>Categorías</label>
        <select multiple name="categories" value={product.categories} onChange={(e) => handleTaxonomyChange(e, 'categories')}>
          {allTaxonomies.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Subcategorías</label>
        <select multiple name="subcategories" value={product.subcategories} onChange={(e) => handleTaxonomyChange(e, 'subcategories')}>
          {allTaxonomies.map(cat => (
            <optgroup key={cat.id} label={cat.name}>
              {cat.subcategories.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.name}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      
      <div className="form-group">
        <label>Imágenes</label>
        {isEditing && images.existing.length > 0 && (
          <div className="image-preview">
            <p>Imágenes actuales:</p>
            {images.existing.map(img => (
              <div key={img} className="image-item">
                <img src={`${process.env.REACT_APP_S3_BASE_URL}/thumbnails_mini/${img}`} alt="thumbnail" />
                <span>{img.substring(0, 20)}...</span>
                <button type="button" onClick={() => removeExistingImage(img)}>×</button>
              </div>
            ))}
          </div>
        )}
        <input type="file" multiple onChange={handleImageChange} accept="image/*" />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          {isEditing ? 'Actualizar Producto' : 'Guardar Producto'}
        </button>
        <Link to="/admin/products" className="btn btn-secondary">
          Cancelar
        </Link>
      </div>
      
    </form>
  );
};

export default ProductForm;