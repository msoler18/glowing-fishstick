// frontend/src/pages/ProductPage.js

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

const generateImageUrls = (reference, totalImages = 10, warehouse) => {
  const fixedReference =
    warehouse === 'PromoOpcion' ? reference.replace(/\s+/g, '_') : reference;
  return {
    thumbnails: Array.from({ length: totalImages }, (_, i) =>
      `${S3_BASE_URL}/thumbnails/_ref_${fixedReference}_img_${i + 1}_of_${totalImages}.jpg`
    ),
    fullSize: Array.from({ length: totalImages }, (_, i) =>
      `${S3_BASE_URL}/_ref_${fixedReference}_img_${i + 1}_of_${totalImages}.jpg`
    ),
  };
};

const ProductPage = () => {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [productImages, setProductImages] = useState({ thumbnails: [], fullSize: [] });
  const [loading, setLoading] = useState(true);
  const [imagesLoading, setImagesLoading] = useState(true);
  const [selectedVariation, setSelectedVariation] = useState(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [predictive, setPredictive] = useState(null);
  const [variationError, setVariationError] = useState('');
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const token = localStorage.getItem('token');
        const { data: fetchedProduct } = await axios.get(
          `${API_URL}/products/${slug}`,
          { headers: { authorization: token } }
        );
        setProduct(fetchedProduct);

        const imageCount = fetchedProduct.image_count || 10;
        const images = generateImageUrls(
          fetchedProduct.reference,
          imageCount,
          fetchedProduct.warehouse
        );
        setProductImages(images);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
        setImagesLoading(false);
      }
    };
    fetchProduct();
  }, [slug]);

  // Fetch predictive quote
  useEffect(() => {
    if (!product) return;
    const fetchEstimate = async () => {
      try {
        const token = localStorage.getItem('token');
        const params = {
          variation: selectedVariation || '',
          quantity: selectedQuantity,
        };
        const { data } = await axios.get(
          `${API_URL}/products/${slug}/estimate`,
          {
            headers: { authorization: token },
            params,
          }
        );
        setPredictive(data);
      } catch (err) {
        console.error('Error fetching estimate:', err);
      }
    };
    fetchEstimate();
  }, [slug, selectedVariation, selectedQuantity, product]);

  if (loading) return <div>Loading...</div>;
  if (!product) return <div>Product not found</div>;
  if (imagesLoading) return <div>Loading images...</div>;

  const hasVariations =
    (Array.isArray(product.variations) && product.variations.length > 0) ||
    (!Array.isArray(product.variations) && product.variations && Object.keys(product.variations).length > 0);

  const handleVariationSelect = (variation) => {
    setSelectedVariation(variation);
    setVariationError('');
  };

  const handleQuantityChange = (quantity) => {
    setSelectedQuantity(quantity);
  };

  const handleRequestQuotation = () => {
    if (hasVariations && !selectedVariation) {
      setVariationError('Por favor, selecciona una variación antes de cotizar.');
      return;
    }
    addToCart(product, selectedVariation, selectedQuantity);
  };

  // Determine displayed public price per new rule
  let displayPublicPrice = null;
  if (product.warehouse === 'En-stock') {
    displayPublicPrice = product.warehousePrice;
  } else if (isAuthenticated) {
    displayPublicPrice = product.publicPrice;
  }

  const faqs = [
    { question: '¿Cómo cuidar adecuadamente este producto?', answer: 'Para cuidar este producto, asegúrate de seguir las instrucciones específicas de lavado y mantenimiento.' },
    { question: '¿Cuánto tiempo tarda en llegar mi pedido?', answer: 'El tiempo de entrega varía según la ubicación, pero generalmente es entre 5 a 10 días hábiles.' },
    { question: '¿Puedo personalizar el producto?', answer: 'Sí, ofrecemos opciones de personalización. Por favor, contáctanos para más detalles.' },
    { question: '¿Qué métodos de pago aceptan?', answer: 'Aceptamos tarjetas de crédito, débito y otros métodos de pago electrónico.' },
  ];

  return (
    <div className="ProductPage container">
      <div className="row">
        {/* Gallery */}
        <div className="ProductPage__Gallery col-12 col-lg-6">
          <ProductImageCarousel
            productReference={product.reference}
            thumbnails={productImages.thumbnails}
            fullSize={productImages.fullSize}
          />
        </div>

        {/* Info */}
        <div className="ProductPage__Info col-12 col-lg-6">
          <h1 className="ProductPage__title">{product.title}</h1>
          <span className="ProductPage__reference">{product.reference}</span>

          {/* Prices */}
          <div className="ProductPage__price">
            {displayPublicPrice && (
              <span className="ProductPage__price--public">
                <strong>Precio público:</strong> {displayPublicPrice}
              </span>
            )}
            {isAuthenticated && product.warehousePrice && (
              <span className="ProductPage__price--warehouse">
                <strong>Precio bodega:</strong> {product.warehousePrice}
              </span>
            )}
          </div>

          <div className="ProductPage__details">
            {/* Description */}
            <div className="ProductPage__description">
              <div dangerouslySetInnerHTML={{ __html: product.description }} />
            </div>

            {/* Packaging Info */}
            {product.warehouse !== 'En-stock' && (
              <div className="ProductPage__packinginfo">
                <ProductPackagingInfo
                  unitsPerPackage={product.cleanUnitsPerPackage}
                  packageDetails={product.cleanPackage}
                  warehouse={product.warehouse}
                />
              </div>
            )}

            {/* Variations */}
            {hasVariations && (
              <div className="ProductPage__variation-block">
                <h3 className="h6">Variaciones disponibles</h3>
                <VariationSelector
                  variations={product.variations}
                  selectedVariation={selectedVariation}
                  onSelectVariation={handleVariationSelect}
                />
                {variationError && (
                  <p className="ProductPage__variation-error">{variationError}</p>
                )}
              </div>
            )}

            {/* Quantity */}
            <div className="ProductPage__quantity-selector">
              <QuantitySelector
                min={1}
                max={10000}
                onQuantityChange={handleQuantityChange}
              />
            </div>

            {/* Predictive quote */}
            {product.warehouse !== 'En-stock' && predictive && (
              <p className="ProductPage__predictive-quote">
                Este producto en esas cantidades tiene un valor aproximado entre{' '}
                <strong>{predictive.min}</strong> y <strong>{predictive.max}</strong>.{' '}
                <em>¡No te quedes con la duda: solicita tu cotización ahora y asegura el mejor precio!</em>
              </p>
            )}

            {/* CTA */}
            <div className="ProductPage__cta">
              <Button
                text="Solicitar una cotización"
                className="btn-primary"
                onClick={handleRequestQuotation}
                disabled={hasVariations && !selectedVariation}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Variations Table */}
      <div className="row">
        <div className="ProductPage__VariationsHeader col-12">
          <img
            src={productImages.thumbnails[0]}
            alt={product.title}
            className="ProductPage__Variations-image"
          />
          <h2 className="ProductPage__Variations-title">{product.title}</h2>
        </div>
        <div className="ProductPage__VariationsTable col-12">
          <ProductVariationsTable
            variations={product.variations}
            warehouse={product.warehouse}
          />
        </div>
      </div>

      {/* FAQ */}
      <div className="row">
        <div className="ProductPage__FAQ col-12">
          <Faq faqs={faqs} />
        </div>
      </div>

      {/* Recommended Products */}
      <div className="row">
        <ProductCarousel
          sectionTitle="Productos Recomendados"
          sectionSubtitle="Elige entre nuestra enorme colección personalizable de bolígrafos, vasos, botellas, tecnología y mucho más."
          endpoint="random-products"
        />
      </div>
    </div>
  );
};

export default ProductPage;
