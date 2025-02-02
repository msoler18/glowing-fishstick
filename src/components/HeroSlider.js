import React, { useState } from 'react';
import Slider from 'react-slick';
import '../styles/components/HeroSlider.scss';
import SliderOne from '../assets/slider/slider_1.jpg';
import SliderTwo from '../assets/slider/slider_2.jpg';
import SliderThree from '../assets/slider/slider_3.jpg';
import SliderOneMobile from '../assets/slider/slider_responsive_1.jpg';
import SliderTwoMobile from '../assets/slider/slider_responsive_2.jpg';
import SliderThreeMobile from '../assets/slider/slider_responsive_3.jpg';
import { PrevArrow, NextArrow } from '../components/CustomArrows';

const HeroSlider = () => {
  const sliderDuration = 5000;

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    autoplay: true,
    autoplaySpeed: sliderDuration,
    arrows: true,
    prevArrow: <PrevArrow />,
    nextArrow: <NextArrow />,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  return (
    <div className="hero-slider container">
      <Slider {...settings}>
        <div className="hero-slider__slide">
          <picture>
            <source media="(min-width:768px)" srcSet={SliderOne} />
            <img
              src={SliderOneMobile}
              alt="Promocionales en-stock"
              className="hero-slider__image"
              loading="lazy"
            />
          </picture>
          <div className="slide-content">
            <h1>Gadgets tecnológicos</h1>
            <p>Innovación y estilo en cada detalle.</p>
            <a href="/categorias/tecnologia" className="btn btn-primary">
              Explora la tecnología
            </a>
          </div>
        </div>
        <div className="hero-slider__slide">
          <picture>
            <source media="(min-width:768px)" srcSet={SliderTwo} />
            <img
              src={SliderTwoMobile}
              alt="Promocionales en-stock"
              className="hero-slider__image"
              loading="lazy"
            />
          </picture>
          <div className="slide-content">
            <h2 className="h1">Artículos de escritura</h2>
            <p>Da vida a tus ideas con estilo y precisión.</p>
            <a href="/categorias/articulos-de-escritura" className="btn btn-primary">
              Escribe con estilo
            </a>
          </div>
        </div>
        <div className="hero-slider__slide">
          <picture>
            <source media="(min-width:768px)" srcSet={SliderThree} />
            <img
              src={SliderThreeMobile}
              alt="Promocionales en-stock"
              className="hero-slider__image"
              loading="lazy"
            />
          </picture>
          <div className="slide-content">
            <h2 className="h1">Artículos promocionales</h2>
            <p>Encuentra el regalo perfecto para cada ocasión.</p>
            <a href="/categorias" className="btn btn-primary">
              Descubre más
            </a>
          </div>
        </div>
      </Slider>
    </div>
  );
};

export default HeroSlider;
