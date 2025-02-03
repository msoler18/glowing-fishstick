import React from 'react';
import '../styles/components/ProductPackagingInfo.scss';

const ProductPackagingInfo = ({ unitsPerPackage, packageDetails, warehouse }) => {
  // Verifica si packageDetails tiene la estructura de CDO promocionales
  const isCDOPackaging =
    packageDetails &&
    packageDetails.volume &&
    packageDetails.weight &&
    packageDetails.measures &&
    packageDetails.quantity;

  // Verifica si se trata de packaging Marpico.
  // Suponemos que la estructura cleanPackage de Marpico incluye la llave "Marca".
  const isMarpicoPackaging = warehouse === 'Marpico' && packageDetails && packageDetails.Marca;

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
          ) : isMarpicoPackaging ? (
            <div className="ProductPackagingInfo__marpico">
              {Object.entries(packageDetails).map(([key, value]) => (
                <div key={key} className="ProductPackagingInfo__detail">
                  <strong>{key}:</strong> {value}
                </div>
              ))}
            </div>
          ) : (
            <>
              {packageDetails && packageDetails.dimensions ? packageDetails.dimensions : ''} /{' '}
              {packageDetails && packageDetails.weight ? packageDetails.weight : ''}
            </>
          )}
        </span>
      </div>
    </div>
  );
};

export default ProductPackagingInfo;
