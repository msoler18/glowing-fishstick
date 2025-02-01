import React from 'react';
import '../styles/components/ProductPackagingInfo.scss';

const ProductPackagingInfo = ({ unitsPerPackage, packageDetails }) => {
  // Se verifica si packageDetails tiene la estructura nueva (CDO promocionales)
  const isCDOPackaging =
    packageDetails &&
    packageDetails.volume &&
    packageDetails.weight &&
    packageDetails.measures &&
    packageDetails.quantity;

  return (
    <div className="ProductPackagingInfo">
      <div className="ProductPackagingInfo__row">
        <span className="ProductPackagingInfo__label">Unidades por Caja:</span>
        <span className="ProductPackagingInfo__value">{unitsPerPackage} Unidades</span>
      </div>
      <div className="ProductPackagingInfo__row">
        <span className="ProductPackagingInfo__label">Empaque:</span>
        <span className="ProductPackagingInfo__value">
          {isCDOPackaging ? (
            <div className="ProductPackagingInfo__cdo">
              <div>
                <strong>{packageDetails.measures.label}</strong> {packageDetails.measures.value}
              </div>
              <div>
                <strong>{packageDetails.volume.label}</strong> {packageDetails.volume.value}
              </div>
              <div>
                <strong>{packageDetails.weight.label}</strong> {packageDetails.weight.value}
              </div>
              <div>
                <strong>{packageDetails.quantity.label}</strong> {packageDetails.quantity.value}
              </div>
            </div>
          ) : (
            <>
              {packageDetails.dimensions} / {packageDetails.weight}
            </>
          )}
        </span>
      </div>
    </div>
  );
};

export default ProductPackagingInfo;
