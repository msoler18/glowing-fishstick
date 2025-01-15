import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../utils/useAuth';

import '../styles/components/ProductCard.scss';
import defaultImage from '../assets/images/image-not-found.png';

const ProductCard = ({ product }) => {
  const [thumbnail1, setThumbnail1] = useState(null);
  const [thumbnail2, setThumbnail2] = useState(null);
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (product && product.reference && product.image_count) {
      const generateImageUrls = (reference, imageCount) => {
        const BASE_URL = `${process.env.REACT_APP_S3_BASE_URL}`;

        return {
          thumbnail1: `${BASE_URL}/thumbnails/_ref_${reference}_img_1_of_${imageCount}.jpg`,
          thumbnail2: `${BASE_URL}/thumbnails/_ref_${reference}_img_2_of_${imageCount}.jpg`,
        };
      };

      const { thumbnail1, thumbnail2 } = generateImageUrls(product.reference, product.image_count);
      setThumbnail1(thumbnail1);
      setThumbnail2(thumbnail2);
    } else {
      setThumbnail1(defaultImage);
      setThumbnail2(defaultImage);
    }
  }, [product.reference, product.image_count]);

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
          <img
            src={thumbnail1}
            alt={product.title || 'Imagen por defecto'}
            className="ProductCard__image"
            onClick={handleScrollToTop}
            onMouseOver={(e) => e.currentTarget.src = hoverImage}
            onMouseOut={(e) => e.currentTarget.src = thumbnail1}
          />
        </Link>
      </div>
      <Link 
        to={`/productos/${product.slug}`}
        onClick={handleScrollToTop}>
          <h3 className="ProductCard__title">{product.title}</h3>
      </Link>
      <span className="ProductCard__reference">
        Referencia: {product.reference}
      </span>
      <span className="ProductCard__stock">
        {sumVariations(product.variations) > 0 ? `🔥 Quedan ${sumVariations(product.variations)} en-stock!` : ''}
      </span>
      {isAuthenticated && (
        <p className="ProductCard__warehouse">
          <span className="ProductCard__warehouse--title">Bodega:</span>
          <span className="ProductCard__warehouse--value">
            <a
              href={product.warehouseUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              {product.warehouse}
            </a>
          </span>
        </p>
      )}
    </div>
  );
};

export default ProductCard;
