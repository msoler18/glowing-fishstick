import React from 'react';
import '../styles/components/ProductVariationsTable.scss';

const ProductVariationsTable = ({ variations }) => {
  return (
    <div className="ProductVariationsTable">
      <h3 className="ProductVariationsTable__title">
        Existencias de este producto
      </h3>
      <table className="ProductVariationsTable__table">
        <thead>
          <tr>
            <th>Color/Variación</th>
            <th>Total Disponible</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(variations).map(([key, value]) => (
            <tr key={key}>
              <td>{key}</td>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductVariationsTable;
