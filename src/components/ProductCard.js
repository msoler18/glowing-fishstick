// frontend/src/components/ProductCard.js
import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../utils/useAuth';
import enStockLogo from '../assets/logos/logo.svg';
import defaultImage from '../assets/images/image-not-found.png';
import { truncateString } from '../utils/truncate';
import '../styles/components/ProductCard.scss';

const ProductCard = ({ product }) => {
  if (!product || !product.image_count || product.image_count <= 0) {
    return null;
  }

  const [thumbnail1, setThumbnail1] = useState(defaultImage);
  const [thumbnail2, setThumbnail2] = useState(null);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Genera URLs de las dos imágenes
  const generateImageUrls = (reference, imageCount, warehouse) => {
    const BASE_URL = process.env.REACT_APP_S3_BASE_URL;
    const fixedReference =
      warehouse === 'PromoOpcion'
        ? reference.replace(/\s/g, '_')
        : reference;
    return {
      thumbnail1: `${BASE_URL}/thumbnails/_ref_${fixedReference}_img_1_of_${imageCount}.jpg`,
      thumbnail2: `${BASE_URL}/thumbnails/_ref_${fixedReference}_img_2_of_${imageCount}.jpg`,
    };
  };

  // Carga sólo la segunda imagen si hay al menos 2
  useEffect(() => {
    if (product.reference && product.image_count) {
      const { thumbnail1, thumbnail2 } = generateImageUrls(
        product.reference,
        product.image_count,
        product.warehouse
      );
      setThumbnail1(thumbnail1);
      setThumbnail2(product.image_count > 1 ? thumbnail2 : null);
    }
  }, [product.reference, product.image_count, product.warehouse]);

  const hasMultipleImages = Boolean(thumbnail2);
  const hoverImage = hasMultipleImages ? thumbnail2 : thumbnail1;

  const handleScrollToTop = () => {
    if (location.pathname.startsWith('/productos')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Nueva lógica de precio:
  // Si la bodega es "En-stock", mostramos siempre "Precio público" usando warehousePrice.
  // En otro caso, usamos publicPrice (y sólo si está autenticado)
  const displayPublicPrice =
    product.warehouse === 'En-stock'
      ? product.warehousePrice
      : (isAuthenticated ? product.publicPrice : null);

  return (
    <div className="ProductCard">
      <div className="ProductCard__image">
        <Link 
          to={`/productos/${product.slug}`}
          aria-label={`Ver detalles de ${product.title}`}>
          <div className="ProductCard__image-wrapper">
            {/* Badge Oferta si es deal */}
            {product.type === 'deal' && (
              <span className="ProductCard__badge">Oferta</span>
            )}
            <img
              src={thumbnail1}
              alt={product.title || 'Imagen por defecto'}
              className="ProductCard__img"
              onClick={handleScrollToTop}
              onMouseOver={
                hasMultipleImages
                  ? (e) => (e.currentTarget.src = hoverImage)
                  : undefined
              }
              onMouseOut={
                hasMultipleImages
                  ? (e) => (e.currentTarget.src = thumbnail1)
                  : undefined
              }
              loading="lazy"
            />
            <img
              src={enStockLogo}
              alt="Logo del sitio"
              className="ProductCard__logo"
              loading="lazy"
            />
          </div>
        </Link>
      </div>

      <div
        className={`ProductCard__stock${
          product.inventoryTotal <= 0 ? ' ProductCard__stock--empty' : ''
        }`}
      >
        {product.inventoryTotal > 0 ? (
          <>
            <span className="ProductCard__stock--label">Existencias:</span>
            <span className="ProductCard__stock--value">
              {product.inventoryTotal.toLocaleString('es-CO')}
            </span>
          </>
        ) : (
          'En-stock: en actualización'
        )}
      </div>

      <Link to={`/productos/${product.slug}`} onClick={handleScrollToTop}>
        <h3 className="ProductCard__title">
          {truncateString(product.title, 32)}
        </h3>
      </Link>

      {/* Mostrar siempre "Precio público" según la nueva lógica */}
      {displayPublicPrice && (
        <div className="ProductCard__prices">
          <span className="ProductCard__price--public">
            Precio público: {displayPublicPrice}
          </span>
        </div>
      )}

      {/* Mantener el footer de cotización */}
      <div className="ProductCard__footer">
        <Link
          to={`/productos/${product.slug}`}
          onClick={handleScrollToTop}
          className="btn btn-primary"
        >
          Cotizar
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
