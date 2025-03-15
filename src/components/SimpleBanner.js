

import React from 'react';
import image from '../assets/slider/morrales.png';
import '../styles/components/SimpleBanner.scss';


const SimpleBanner = ({totalProducts, totalColors}) => {
 
  return (
    <div className="SimpleBanner container General__container">
      <div className="SimpleBanner__text">
        <p className="SimpleBanner__subtitle">
        La plataforma de promocionales más grande del país.
        </p>
        <h2 className="SimpleBanner__title">
          ¡Lleva tu marca al siguiente nivel!
        </h2>
        <p className="SimpleBanner__stats">
          Contamos con <strong>{totalProducts}</strong> productos y{' '}
          <strong>{totalColors}</strong> variaciones listas para personalizar.
          <br />
          ¡Aprende cómo aprovecharlos al máximo!
        </p>
        <a href="/productos/todos" className="btn btn-primary">
          Ver todos los productos
        </a>
      </div>
    </div>
  );
};


export default SimpleBanner;