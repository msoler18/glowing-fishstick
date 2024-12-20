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
    autoplay: false,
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
            <h1>Artículos de escritura</h1>
            <p>Da vida a tus ideas con estilo y precisión.</p>
            <a href="/categorias/articulos-de-escritura" className="btn btn-primary">
              Escribe con estilo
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
            <h2 className="h1">Paraguas personalizados</h2>
            <p>Protege tu día con un toque único y especial.</p>
            <a href="/categorias/paraguas-e-impermeables" className="btn btn-primary">
              Descubre más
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
            <h2 className="h1">Llaveros únicos</h2>
            <p>Lleva tu marca a todas partes con estilo y practicidad.</p>
            <a href="/categorias/llaveros" className="btn btn-primary">
              Personaliza ahora
            </a>
          </div>
        </div>
      </Slider>
    </div>
  );
};

export default HeroSlider;
