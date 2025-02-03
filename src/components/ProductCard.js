import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../utils/useAuth';
import enStockLogo from '../assets/logos/logo.svg'; // Importamos el logo

import '../styles/components/ProductCard.scss';
import defaultImage from '../assets/images/image-not-found.png';

const ProductCard = ({ product }) => {
  const [thumbnail1, setThumbnail1] = useState(null);
  const [thumbnail2, setThumbnail2] = useState(null);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Función para generar las URLs de las imágenes
  const generateImageUrls = (reference, imageCount, warehouse) => {
    const BASE_URL = process.env.REACT_APP_S3_BASE_URL;
    // Si el warehouse es "PromoOpcion", se reemplazan los espacios por underscores
    const fixedReference = warehouse === 'PromoOpcion' ? reference.replace(/\s+/g, '_') : reference;
    return {
      thumbnail1: `${BASE_URL}/thumbnails/_ref_${fixedReference}_img_1_of_${imageCount}.jpg`,
      thumbnail2: `${BASE_URL}/thumbnails/_ref_${fixedReference}_img_2_of_${imageCount}.jpg`,
    };
  };

  useEffect(() => {
    if (product && product.reference && product.image_count) {
      // Generar las URLs pasando la bodega
      const { thumbnail1, thumbnail2 } = generateImageUrls(product.reference, product.image_count, product.warehouse);
      setThumbnail1(thumbnail1);
      setThumbnail2(thumbnail2);
    } else {
      setThumbnail1(defaultImage);
      setThumbnail2(defaultImage);
    }
  }, [product.reference, product.image_count, product.warehouse]);

  const hoverImage = thumbnail2 || thumbnail1;

  const sumVariations = (variations) => {
    return Object.values(variations).reduce((total, value) => total + Number(value), 0);
  };

  const handleScrollToTop = () => {
    if (location.pathname.startsWith('/productos')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="ProductCard">
      <div className="ProductCard__image">
        <Link to={`/productos/${product.slug}`}>
          <div className="ProductCard__image-wrapper">
            <img
              src={thumbnail1}
              alt={product.title || 'Imagen por defecto'}
              className="ProductCard__img"
              onClick={handleScrollToTop}
              onMouseOver={(e) => (e.currentTarget.src = hoverImage)}
              onMouseOut={(e) => (e.currentTarget.src = thumbnail1)}
            />
            {/* Logo inyectado en la esquina de la imagen */}
            <img
              src={enStockLogo}
              alt="Logo del sitio"
              className="ProductCard__logo"
            />
          </div>
        </Link>
      </div>
      <Link to={`/productos/${product.slug}`} onClick={handleScrollToTop}>
        <h3 className="ProductCard__title">{product.title}</h3>
      </Link>
      <span className="ProductCard__reference">
        Referencia: {product.reference}
      </span>
      {isAuthenticated && (
        <p className="ProductCard__warehouse">
          <span className="ProductCard__warehouse--title">Bodega:</span>
          <span className="ProductCard__warehouse--value">
            <a href={product.warehouseUrl} rel="noopener noreferrer" target="_blank">
              {product.warehouse}
            </a>
          </span>
        </p>
      )}
    </div>
  );
};

export default ProductCard;
