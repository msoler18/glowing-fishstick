import React from 'react';
import '../styles/components/MasonryGrid.scss';

//Images
import barVino from '../assets/slider/bar_vino.jpg';
import bicicleta from '../assets/slider/bicicleta.jpg';
import cuidado from '../assets/slider/cuidado_personal.jpg';
import herramientas from '../assets/slider/herramientas.jpg';
import escritura from '../assets/slider/escritura.jpg';
import hogar from '../assets/slider/hogar.jpg';
import llaveros from '../assets/slider/llaveros.jpg';
import mugs from '../assets/slider/mugs.jpg';
import oficina from '../assets/slider/oficina.jpg';
import paraguas from '../assets/slider/paraguas.jpg';


const categories = [
  {
    name: 'Bar y vino',
    subtitle: 'Destapadores, sets, copas',
    image: barVino,
    url: '/categorias/bar-y-vino',
  },
  {
    name: 'Bicicleta',
    subtitle: 'Toallas, sets, morrales',
    image: bicicleta,
    url: '/categorias/bicicleta',
  },
  {
    name: 'Cuidado personal',
    subtitle: 'Gel, esterilizadores, antibacteriales',
    image: cuidado,
    url: '/categorias/pharma-y-cuidado-personal',
  },
  {
    name: 'Herramientas',
    subtitle: 'Candados, metros, sets',
    image: herramientas,
    url: '/categorias/herramientas',
  },
  {
    name: 'Escritura',
    subtitle: 'Lapices, estuches, portaminas, bolígrafos',
    image: escritura,
    url: '/categorias/articulos-de-escritura',
  },
  {
    name: 'Hogar',
    subtitle: 'Bar, artículos cocina, portacomidas',
    image: hogar,
    url: '/categorias/hogar',
  },
  {
    name: 'LLaveros',
    subtitle: 'Con luz, metálicos, especiales',
    image: llaveros,
    url: '/categorias/llaveros',
  },
  {
    name: 'Mugs y bebidas',
    subtitle: 'Botilitos, mugs, termos',
    image: mugs,
    url: '/categorias/mugs-botilitos-vasos-y-termos',
  },
  {
    name: 'Artículos de oficina',
    subtitle: 'Libretas, artículos escritorio, tarjeteros',
    image: oficina,
    url: '/categorias/oficina',
  },
  {
    name: 'Paraguas',
    subtitle: 'Golf, lujo. impermeables',
    image: paraguas,
    url: '/categorias/paraguas-e-impermeables',
  }
];

const MasonryGrid = () => {
  return (
    <div className="MasonryGrid container">
      <h2 className="MasonryGrid__title">
        Explora Nuestras Categorías
      </h2>
      <p className="MasonryGrid__subtitle">
        Descubre una amplia variedad de productos cuidadosamente seleccionados para cada necesidad.
        Encuentra inspiración y calidad en nuestras categorías más populares.
      </p>
      <div className="masonry">
        {categories.slice(0, 10).map((category, index) => (
          <div key={index} className={`masonry__item masonry__item--${index % 5}`}>
            <a href={category.url} className="masonry__link">
              <img
                src={category.image}
                alt={category.name}
                className="masonry__image"
                loading="lazy"
              />
              <div className="masonry__overlay">
                <h2 className="masonry__title">
                  {category.name}
                </h2>
                <p className="masonry__subtitle">
                  {category.subtitle}
                </p>
              </div>
            </a>
          </div>
        ))}
      </div>
      <div className="MasonryGrid__cta">
        <a
          href="/categorias"
          className="btn btn-primary">
          Ver categorías
        </a>
      </div>
    </div>
  );
};

export default MasonryGrid;
