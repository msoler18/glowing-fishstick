import React, { useState } from 'react';
import '../styles/components/Megamenu.scss';
import { useCart } from '../context/CartContext';

import downArrow from '../assets/icons/downArrow.svg';
import nature from '../assets/icons/nature.svg';
import smartCoti from '../assets/icons/smartCoti.png';

const Megamenu = () => {

  const { openSmartCoti } = useCart();

  const [activeCategory, setActiveCategory] = useState(null);

  const handleMouseEnter = (category) => {
    setActiveCategory(category);
  };

  const handleMouseLeave = () => {
    setActiveCategory(null);
  };

  const scrollToDeals = (e) => {
    e.preventDefault();
    const target = document.getElementById('deals');
    if (!target) return;
    const HEADER_OFFSET = 400;
    const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({
      top: elementPosition - HEADER_OFFSET,
      behavior: 'smooth',
    });
  };

  return (
    <div className="megamenu">
      <a
        href="#deals"
        className="btn btn-primary mr-5"
        onClick={scrollToDeals}
      >
        Ofertas
      </a>
      <a
       href="/productos/todos"
       class="btn btn-primary highlighted mr-5">
        Todos los productos
      </a>
      <a
       href="/categorias/ecologia-ecopromo"
       class="btn btn-tertiary highlighted mr-5 btn-icon">
        <img
          src={nature}
          alt="Arrow"
          className="menu-icon"
        />
          Ecología - EcoPromo
      </a>
      <a
       href="/categorias"
       class="btn btn-primary highlighted green">
        Categorias y productos
      </a>
      <a
        href="#"
        class="btn-abstract"
        id="smart-coti"
        onClick={(e) => {
          e.preventDefault();
          openSmartCoti();
        }}
      >
        <img
          src={smartCoti}
          alt="Cotización inteligente"
          className="menu-icon"
          loading="lazy"
        />
        Smart Coti
      </a>
    </div>
  );

};

export default Megamenu;
