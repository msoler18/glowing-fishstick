import React, { useState, useCallback } from 'react';
import '../styles/components/QuantitySelector.scss';
import debounce from 'lodash/debounce';;

const QuantitySelector = React.memo(({ min = 100, max = 500, onQuantityChange }) => {
  const [quantity, setQuantity] = useState((max + min) / 2); 

  const debouncedOnQuantityChange = useCallback(
    debounce((newQuantity) => {
      onQuantityChange(newQuantity);
    }, 300),
    [onQuantityChange]
  );

  const handleChange = (event) => {
    const newQuantity = parseInt(event.target.value, 10);
    setQuantity(newQuantity);
    debouncedOnQuantityChange(newQuantity);
  };

  return (
    <div className="QuantitySelector">
      <h3>Selecciona una cantidad</h3>
      <div className="QuantitySelector__slider-container">
        <input
          type="range"
          min={min}
          max={max}
          value={quantity}
          onChange={handleChange}
          className="QuantitySelector__slider"
        />
        <div className="QuantitySelector__tooltip" style={{ left: `${((quantity - min) / (max - min)) * 100}%` }}>
          {quantity}
        </div>
      </div>
      <div className="QuantitySelector__labels">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
});

export default QuantitySelector;
