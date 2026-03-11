import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminNav from '../components/admin/AdminNav';
import '../styles/pages/AdminCategoryMappingsPage.scss';

const API_URL = process.env.REACT_APP_API_URL;

const PROVIDER_OPTIONS = [
  { value: 'cdo', label: 'CDO' },
  { value: 'marpico', label: 'Marpico' },
  { value: 'shopify', label: 'Boton Promo' },
  { value: 'promoopcion', label: 'PromoOpcion' },
  { value: 'catalogos', label: 'Catalogos Promocionales' },
];

const AdminCategoryMappingsPage = () => {
  const [provider, setProvider] = useState('cdo');
  const [mappings, setMappings] = useState([]);
  const [taxonomies, setTaxonomies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTargetCategoryId, setEditTargetCategoryId] = useState('');
  const [editTargetSubcategoryId, setEditTargetSubcategoryId] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProviderCategoryKey, setNewProviderCategoryKey] = useState('');
  const [newTargetCategoryId, setNewTargetCategoryId] = useState('');
  const [newTargetSubcategoryId, setNewTargetSubcategoryId] = useState('');

  const getAuthHeader = () => ({
    Authorization: `Bearer ${localStorage.getItem('admToken')}`,
  });

  useEffect(() => {
    const fetchTaxonomies = async () => {
      try {
        const res = await axios.get(`${API_URL}/admin/products/taxonomies`, {
          headers: getAuthHeader(),
        });
        setTaxonomies(res.data);
      } catch (err) {
        setError('Error al cargar categorías del sitio.');
      }
    };
    fetchTaxonomies();
  }, []);

  useEffect(() => {
    const fetchMappings = async () => {
      if (!provider) return;
      setLoading(true);
      setError('');
      try {
        const res = await axios.get(`${API_URL}/admin/category-mappings`, {
          params: { provider },
          headers: getAuthHeader(),
        });
        setMappings(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Error al cargar mapeos.');
      } finally {
        setLoading(false);
      }
    };
    fetchMappings();
  }, [provider]);

  const subcategoriesForCategory = (categoryId) => {
    const cat = taxonomies.find((c) => c.id === parseInt(categoryId, 10));
    return cat?.subcategories || [];
  };

  const startEdit = (mapping) => {
    setEditingId(mapping.id);
    setEditTargetCategoryId(mapping.targetCategoryId?.toString() || '');
    setEditTargetSubcategoryId(mapping.targetSubcategoryId?.toString() || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTargetCategoryId('');
    setEditTargetSubcategoryId('');
  };

  const saveEdit = async () => {
    if (!editingId) return;
    if (!editTargetCategoryId) {
      setError('Selecciona una categoría del sitio.');
      return;
    }
    setError('');
    try {
      await axios.put(
        `${API_URL}/admin/category-mappings/${editingId}`,
        {
          targetCategoryId: parseInt(editTargetCategoryId, 10),
          targetSubcategoryId: editTargetSubcategoryId
            ? parseInt(editTargetSubcategoryId, 10)
            : null,
        },
        { headers: getAuthHeader() }
      );
      setSuccess('Mapeo actualizado.');
      setTimeout(() => setSuccess(''), 3000);
      cancelEdit();
      const res = await axios.get(`${API_URL}/admin/category-mappings`, {
        params: { provider },
        headers: getAuthHeader(),
      });
      setMappings(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este mapeo?')) return;
    setError('');
    try {
      await axios.delete(`${API_URL}/admin/category-mappings/${id}`, {
        headers: getAuthHeader(),
      });
      setMappings((prev) => prev.filter((m) => m.id !== id));
      setSuccess('Mapeo eliminado.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al eliminar.');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newProviderCategoryKey.trim() || !newTargetCategoryId) {
      setError('Categoría de bodega y categoría del sitio son obligatorios.');
      return;
    }
    setError('');
    try {
      await axios.post(
        `${API_URL}/admin/category-mappings`,
        {
          provider,
          providerCategoryKey: newProviderCategoryKey.trim(),
          targetCategoryId: parseInt(newTargetCategoryId, 10),
          targetSubcategoryId: newTargetSubcategoryId
            ? parseInt(newTargetSubcategoryId, 10)
            : null,
        },
        { headers: getAuthHeader() }
      );
      setSuccess('Mapeo creado.');
      setTimeout(() => setSuccess(''), 3000);
      setShowAddForm(false);
      setNewProviderCategoryKey('');
      setNewTargetCategoryId('');
      setNewTargetSubcategoryId('');
      const res = await axios.get(`${API_URL}/admin/category-mappings`, {
        params: { provider },
        headers: getAuthHeader(),
      });
      setMappings(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear mapeo.');
    }
  };

  return (
    <div className="admin-category-mappings-page container">
      <header className="admin-category-mappings-page__header">
        <h1>Mapeo de categorías</h1>
      </header>

      <AdminNav />

      <p className="admin-category-mappings-page__intro">
        Asigna las categorías que vienen de cada bodega a las categorías del sitio. Ejecuta una sincronización para que aparezcan aquí las categorías vistas en los productos.
      </p>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="admin-category-mappings-page__provider">
        <label htmlFor="provider-select">Bodega</label>
        <select
          id="provider-select"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        >
          {PROVIDER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-category-mappings-page__actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setShowAddForm(true)}
        >
          Añadir mapeo
        </button>
      </div>

      {showAddForm && (
        <form className="mapping-form mapping-form--add" onSubmit={handleAdd}>
          <h3>Nuevo mapeo</h3>
          <p className="mapping-form__help">
            Sirve para definir cómo se traduce cada categoría que envía la bodega a una categoría (y opcionalmente subcategoría) del sitio. Así, cuando sincronices productos, quedarán asignados a la taxonomía correcta. Usa el nombre exacto que aparece en la lista de mapeos o el que envía la bodega.
          </p>
          <div className="form-row">
            <div className="form-group">
              <label>Categoría en la bodega</label>
              <input
                type="text"
                value={newProviderCategoryKey}
                onChange={(e) => setNewProviderCategoryKey(e.target.value)}
                placeholder="Nombre exacto que envía la bodega"
              />
            </div>
            <div className="form-group">
              <label>Categoría en el sitio</label>
              <select
                value={newTargetCategoryId}
                onChange={(e) => {
                  setNewTargetCategoryId(e.target.value);
                  setNewTargetSubcategoryId('');
                }}
              >
                <option value="">— Seleccionar —</option>
                {taxonomies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Subcategoría en el sitio</label>
              <select
                value={newTargetSubcategoryId}
                onChange={(e) => setNewTargetSubcategoryId(e.target.value)}
              >
                <option value="">— Ninguna —</option>
                {subcategoriesForCategory(newTargetCategoryId).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Guardar
            </button>
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => {
                setShowAddForm(false);
                setNewProviderCategoryKey('');
                setNewTargetCategoryId('');
                setNewTargetSubcategoryId('');
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Cargando mapeos...</p>
      ) : (
        <div className="mappings-table-wrapper">
          <table className="mappings-table">
            <thead>
              <tr>
                <th>Categoría en la bodega</th>
                <th>Categoría en el sitio</th>
                <th>Subcategoría en el sitio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {mappings.length === 0 ? (
                <tr>
                  <td colSpan="4">
                    No hay mapeos para esta bodega. Añade uno o sincroniza la bodega para que aparezcan categorías.
                  </td>
                </tr>
              ) : (
                mappings.map((m) => (
                  <tr key={m.id}>
                    <td>{m.providerCategoryKey}</td>
                    <td>
                      {editingId === m.id ? (
                        <select
                          value={editTargetCategoryId}
                          onChange={(e) => {
                            setEditTargetCategoryId(e.target.value);
                            setEditTargetSubcategoryId('');
                          }}
                        >
                          <option value="">— Seleccionar —</option>
                          {taxonomies.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        m.targetCategory?.name ?? '—'
                      )}
                    </td>
                    <td>
                      {editingId === m.id ? (
                        <select
                          value={editTargetSubcategoryId}
                          onChange={(e) => setEditTargetSubcategoryId(e.target.value)}
                        >
                          <option value="">— Ninguna —</option>
                          {subcategoriesForCategory(editTargetCategoryId).map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        m.targetSubcategory?.name ?? '—'
                      )}
                    </td>
                    <td>
                      {editingId === m.id ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={saveEdit}
                          >
                            Guardar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={cancelEdit}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => startEdit(m)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(m.id)}
                          >
                            Eliminar
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCategoryMappingsPage;
