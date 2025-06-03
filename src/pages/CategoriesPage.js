import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

import Seo from '../components/Seo';
import CategoryHeader from '../components/CategoryHeader';
import loadCategoryImages from '../utils/loadCategoriesImages';
import {
  generateCollectionPageSchema,
  generateBreadcrumbSchema
} from '../utils/schemaGenerators';
import '../styles/pages/CategoryPage.scss';

const API_URL = process.env.REACT_APP_API_URL;
const SITE_URL = process.env.REACT_APP_SITE_URL || 'https://www.promocionalesenstock.com';

const normalizeSlug = (slug) => {
  return slug.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
};

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const categoryImages = loadCategoryImages();

  // 1) Fetch de categorías (+ subcategorías) al montar
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_URL}/categories`, {
          headers: { authorization: token },
        });
        setCategories(response.data);
      } catch (error) {
        console.error('Error fetching categories', error);
      }
    };

    fetchCategories();
  }, []);

  // 2) Agrupar en filas de 4 categorías cada una
  const chunkArray = (array, size) => {
    const result = [];
    for (let i = 0; i < array.length; i += size) {
      result.push(array.slice(i, i + size));
    }
    return result;
  };
  const categoryChunks = chunkArray(categories, 4);

  const pageTitle = 'Categorías – Promocionales en Stock – Catálogo de productos promocionales personalizados en Colombia.';
  const pageDescription =
    'Explora nuestra amplia selección de productos promocionales diseñados para satisfacer tus necesidades en cada aspecto de tu vida. Desde artículos para el hogar y herramientas prácticas, hasta tecnología innovadora y soluciones de cuidado personal.';
  const canonicalUrl = '/categorias';
  const breadcrumbs = [
    { name: 'Inicio', url: '/' },
    { name: 'Categorías', url: '/categorias' },
  ];
  const breadcrumbJsonLd = generateBreadcrumbSchema(breadcrumbs);
  const collectionJsonLd = generateCollectionPageSchema({
    title: pageTitle,
    description: pageDescription,
    url: canonicalUrl,
    breadcrumbs,
    currentPage: 1,
    totalPages: 1,
  });
  const additionalMetaTags = [
    { name: 'robots', content: 'index,follow' },
    {
      name: 'keywords',
      content:
        'categorías promocionales, productos promocionales, merchandising corporativo, regalos empresariales',
    },
    { name: 'author', content: 'Promocionales en Stock' },
  ];

  return (
    <div className="CategoriesPage container">
      {/* == SEO y JSON-LD == */}
      <Seo
        title={pageTitle}
        description={pageDescription}
        canonicalUrl={canonicalUrl}
        prevPageUrl={null}
        nextPageUrl={null}
        ogImage="/images/og-default.jpg"
        ogType="website"
        jsonLd={collectionJsonLd}
        additionalMeta={additionalMetaTags}
        siteUrl={SITE_URL}
      />

      {/* == Encabezado visual == */}
      <CategoryHeader title="Categorías" subtitle={pageDescription} />

      {/* == Render de categorías en cuadrícula 4xN == */}
      {categoryChunks.map((chunk, rowIndex) => (
        <div key={rowIndex} className="categories-row">
          <div className="row">
            {chunk.map((category) => {
              const imageKey = `${normalizeSlug(category.slug)}.svg`;
              const categoryImage = categoryImages[imageKey];

              return (
                <div key={category.id} className="category-item col-12 col-md-3">
                  {categoryImage ? (
                    <img
                      src={categoryImage.default || categoryImage}
                      alt={category.name}
                      className="category-icon"
                      loading="lazy"
                    />
                  ) : (
                    <div className="category-icon-placeholder">No Image</div>
                  )}
                  <div className="categories-list-links">
                    <h2>{category.name}</h2>
                    <ul>
                      {category.subcategories.map((subcategory) => (
                        <li key={subcategory.id}>
                          <Link
                            to={`/categorias/${category.slug}/${subcategory.slug}`}
                            className={
                              subcategory.name.toLowerCase() === 'todos'
                                ? 'subcategory-todos'
                                : ''
                            }
                            aria-label={`Ver detalles de ${subcategory.name}`}
                          >
                            {subcategory.name}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link 
                        to={`/categorias/${category.slug}`}
                        aria-label={`Ver detalles de ${category.name}`}>Todos</Link>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CategoriesPage;
