import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../utils/useAuth';
import enStockLogo from '../assets/logos/en_stock_logo.svg';
import defaultImage from '../assets/images/image-not-found.png';
import { truncateString } from '../utils/truncate';
import '../styles/components/ProductCard.scss';

const ProductCard = ({ product }) => {
  const [thumbnail1, setThumbnail1] = useState(defaultImage);
  const [thumbnail2, setThumbnail2] = useState(null);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // La lógica usa el array 'image_files' que viene del backend.
    if (product && Array.isArray(product.image_files) && product.image_files.length > 0) {
      const BASE_URL = process.env.REACT_APP_S3_BASE_URL;
      setThumbnail1(`${BASE_URL}/thumbnails/${product.image_files[0]}`);
      
      if (product.image_files.length > 1) {
        setThumbnail2(`${BASE_URL}/thumbnails/${product.image_files[1]}`);
      } else {
        setThumbnail2(null);
      }
    } else {
      // Si no hay imágenes en el array, se usa la imagen por defecto.
      setThumbnail1(defaultImage);
      setThumbnail2(null);
    }
  }, [product]);

  if (!product) {
    return null;
  }

  const hasMultipleImages = Boolean(thumbnail2);
  const hoverImage = hasMultipleImages ? thumbnail2 : thumbnail1;

  const handleScrollToTop = () => {
    if (location.pathname.startsWith('/productos')) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const displayPublicPrice =
    product.warehouse === 'En-stock'
      ? product.warehousePrice
      : (isAuthenticated ? product.publicPrice : null);

  return (
    <div className="ProductCard">
      <div className="ProductCard__image">
        <Link to={`/productos/${product.slug}`} aria-label={`Ver detalles de ${product.title}`}>
          <div className="ProductCard__image-wrapper">
            {product.type === 'deal' && <span className="ProductCard__badge">Oferta</span>}
            <img
              src={thumbnail1}
              alt={product.title || 'Imagen por defecto'}
              className="ProductCard__img"
              onClick={handleScrollToTop}
              onMouseOver={hasMultipleImages ? (e) => (e.currentTarget.src = hoverImage) : undefined}
              onMouseOut={hasMultipleImages ? (e) => (e.currentTarget.src = thumbnail1) : undefined}
              loading="lazy"
              onError={(e) => { e.currentTarget.src = defaultImage; }} // Fallback por si la imagen no carga
            />
            <img src={enStockLogo} alt="Logo del sitio" className="ProductCard__logo" loading="lazy" />
          </div>
        </Link>
      </div>

      <div className="ProductCard__data">

          <div
            className={`ProductCard__stock${
              product.inventoryTotal <= 0 ? ' ProductCard__stock--empty' : ''
            }`}>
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
            <h3 className="ProductCard__title">{truncateString(product.title, 20)}...</h3>
          </Link>

          {displayPublicPrice && (
            <div className="ProductCard__prices">
              <span className="ProductCard__price--public">Precio público: {displayPublicPrice}</span>
            </div>
          )}

          <div className="ProductCard__footer">
            <Link to={`/productos/${product.slug}`} onClick={handleScrollToTop} className="btn btn-primary">
              Cotizar
            </Link>
          </div>

      </div>

    </div>
  );
};

export default ProductCard;