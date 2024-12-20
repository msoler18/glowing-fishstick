import React from 'react';
import '../styles/components/ProductPackagingInfo.scss';


const ProductPackagingInfo = ({ unitsPerPackage, packageDetails }) => {
  return (
    <div className="ProductPackagingInfo">
      <div className="ProductPackagingInfo__row">
        <span className="ProductPackagingInfo__label">Unidades por Caja:</span>
        <span className="ProductPackagingInfo__value">{unitsPerPackage} Unidades</span>
      </div>
      <div className="ProductPackagingInfo__row">
        <span className="ProductPackagingInfo__label">Empaque:</span>
        <span className="ProductPackagingInfo__value">
          {packageDetails.dimensions} / {packageDetails.weight}
        </span>
      </div>
    </div>
  );
};

export default ProductPackagingInfo;
