import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import ProductImageCarousel from '../components/ProductImageCarousel';
import VariationSelector from '../components/VariationSelector';
import QuantitySelector from '../components/QuantitySelector';
import Button from '../components/Button';
import ProductPackagingInfo from '../components/ProductPackagingInfo';
import ProductVariationsTable from '../components/ProductVariationsTable';
import Faq from '../components/Faq';
import ProductCarousel from '../components/ProductCarousel';
import { useCart } from '../context/CartContext';
import useAuth from '../utils/useAuth';

import '../styles/pages/ProductPage.scss';

const API_URL = process.env.REACT_APP_API_URL;
const S3_BASE_URL = process.env.REACT_APP_S3_BASE_URL || '';

const ProductPage = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [productImages, setProductImages] = useState({ thumbnails: [], fullSize: [] });
  const [loading, setLoading] = useState(true);
  const [imagesLoading, setImagesLoading] = useState(true);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const generateImageUrls = (reference, totalImages = 10) => {
    return {
      thumbnails: Array.from({ length: totalImages }, (_, i) =>
        `${S3_BASE_URL}/thumbnails/_ref_${reference}_img_${i + 1}_of_${totalImages}.jpg`
      ),
      fullSize: Array.from({ length: totalImages }, (_, i) =>
        `${S3_BASE_URL}/_ref_${reference}_img_${i + 1}_of_${totalImages}.jpg`
      ),
    };
  };

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_URL}/products/${slug}`, {
          headers: {
            authorization: token,
          },
        });

        const fetchedProduct = response.data;
        setProduct(fetchedProduct);

        // Generar URLs de imágenes
        const imageCount = fetchedProduct.image_count || 10; // Usar 10 como predeterminado si no hay image_count
        const images = generateImageUrls(fetchedProduct.reference, imageCount);
        setProductImages(images);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
        setImagesLoading(false);
      }
    };

    fetchProduct();
  }, [slug, API_URL]);

  if (loading) return <div>Loading...</div>;
  if (!product) return <div>Product not found</div>;
  if (imagesLoading) return <div>Loading images...</div>;

  const handleVariationSelect = (variation) => {
    setSelectedVariation(variation);
  };

  const handleQuantityChange = (quantity) => {
    setSelectedQuantity(quantity);
  };

  const handleAddToCart = () => {
    addToCart(product, selectedVariation, selectedQuantity);
  };

  const faqs = [
    {
      question: '¿Cómo cuidar adecuadamente este producto?',
      answer: 'Para cuidar este producto, asegúrate de seguir las instrucciones específicas de lavado y mantenimiento.',
    },
    {
      question: '¿Cuánto tiempo tarda en llegar mi pedido?',
      answer: 'El tiempo de entrega varía según la ubicación, pero generalmente es entre 5 a 10 días hábiles.',
    },
    {
      question: '¿Este producto viene con garantía?',
      answer: 'Sí, este producto tiene una garantía de 1 año contra defectos de fabricación.',
    },
    {
      question: '¿Puedo personalizar el producto?',
      answer: 'Sí, ofrecemos opciones de personalización. Por favor, contáctanos para más detalles.',
    },
    {
      question: '¿Qué métodos de pago aceptan?',
      answer: 'Aceptamos tarjetas de crédito, débito y otros métodos de pago electrónico.',
    },
  ];

  const productDescription = { __html: product.description };

  // Solo usar thumbnails. Si no hay thumbnails, usar un placeholder.
  const variationHeaderImage = productImages.thumbnails.length > 0
    ? productImages.thumbnails[0]
    : '/path/to/placeholder.jpg';

  return (
    <div className="ProductPage container">
      <div className="row">
        <div className="ProductPage__Gallery col-6">
          <ProductImageCarousel
            productReference={product.reference}
            thumbnails={productImages.thumbnails}
            fullSize={productImages.fullSize}
          />
        </div>
        <div className="ProductPage__Info col-6">
          <h1 className="ProductPage__title">{product.title}</h1>
          <span className="ProductPage__reference">{product.reference}</span>
          {isAuthenticated && (
            <p className="ProductCard__warehouse">
              <span className="ProductCard__warehouse--title">Bodega:</span>
              <span className="ProductCard__warehouse--value">
                <a href={product.warehouseUrl}>{product.warehouse}</a>
              </span>
            </p>
          )}
          <div className="ProductPage__details">
            <div className="ProductPage__description">
              <div dangerouslySetInnerHTML={productDescription} />
            </div>
            <div className="ProductPage__packinginfo">
              <ProductPackagingInfo
                unitsPerPackage={product.cleanUnitsPerPackage}
                packageDetails={product.cleanPackage}
              />
            </div>
            <div className="ProductPage__variation-selector">
              <h3>Selecciona una opción</h3>
              <VariationSelector
                variations={product.variations}
                onSelectVariation={handleVariationSelect}
              />
            </div>
            <div className="ProductPage__quantity-selector">
              <QuantitySelector
                min={100}
                max={500}
                onQuantityChange={handleQuantityChange}
              />
            </div>
            <div className="ProductPage__cta">
              <Button
                text="Solicitar una cotización"
                className="btn-primary"
                onClick={handleAddToCart}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="ProductPage__VariationsHeader col-12">
          <img
            src={variationHeaderImage}
            alt={product.title}
            className="ProductPage__Variations-image"
          />
          <h2 className="ProductPage__Variations-title">{product.title}</h2>
        </div>
        <div className="ProductPage__VariationsTable col-12">
          <ProductVariationsTable variations={product.variations} />
        </div>
      </div>
      <div className="row">
        <div className="ProductPage__FAQ col-12">
          <Faq faqs={faqs} />
        </div>
      </div>
      <div className="row">
        <ProductCarousel
          sectionTitle="Productos Recomendados"
          sectionSubtitle="Elija de nuestra enorme colección personalizable."
        />
      </div>
    </div>
  );
};

export default ProductPage;
