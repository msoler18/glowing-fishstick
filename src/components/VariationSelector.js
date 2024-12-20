import React, { useState, useEffect } from 'react';
import '../styles/components/VariationSelector.scss';

const VariationSelector = React.memo(({ variations, selectedVariation, onSelectVariation }) => {
  const [currentVariation, setCurrentVariation] = useState(selectedVariation || null);

  const colorMap = {
    rojo: '#ff0000',
    azul: '#0000ff',
    verde: '#008000',
    amarillo: '#ffff00',
    negro: '#000000',
    blanco: '#ffffff',
    fucsia: '#ff00ff',
    silver: '#c0c0c0',
    naranja: '#ffa500',
    morado:'#5a14c0',
    gris:'#e7e7e7'
  };

  const getColorCode = (variationName) => {
    const colorKey = variationName.split(' ')[0].toLowerCase();
    return colorMap[colorKey] || null;
  };

  useEffect(() => {
    setCurrentVariation(selectedVariation);
  }, [selectedVariation]);

  const handleSelectVariation = (variation) => {
    setCurrentVariation(variation);
    onSelectVariation(variation);
  };

  return (
    <div className="VariationSelector">
      {Object.keys(variations).map((variation) => (
        <label key={variation} className="VariationSelector__label">
          <input
            type="radio"
            name="variation"
            value={variation}
            checked={currentVariation === variation}
            onChange={() => handleSelectVariation(variation)}
          />
          <span
            className={`VariationSelector__option ${getColorCode(variation) ? 'color' : 'text'}`}
            style={{ backgroundColor: getColorCode(variation) || '#f0f0f0' }}
          >
            {!getColorCode(variation) && variation}
          </span>
        </label>
      ))}
    </div>
  );
});

export default VariationSelector;
