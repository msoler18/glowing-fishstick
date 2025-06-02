import React from 'react';
import { createRoot } from 'react-dom/client';      
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import './styles/main.scss';
import App from './App';
import { HelmetProvider } from 'react-helmet-async';

const container = document.getElementById('root');


const root = createRoot(container);

root.render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
