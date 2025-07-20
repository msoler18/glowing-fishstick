import React from 'react';
import '../styles/components/ProductVariationsTable.scss';

/**
 * @file ProductVariationsTable.jsx
 * @description A component that displays a table of stock availability for product variations.
 * It intelligently handles different data structures for variations based on the provider.
 */
const ProductVariationsTable = ({ variations, warehouse }) => {

  // --- Caso Principal: Para bodegas con variaciones en formato de objeto simple ---
  // Esto funcionará para CDO, PromoOpcion, Catalogos, y cualquier proveedor que
  // envíe el stock en el formato: { "Color/Variante": Cantidad }
  if (variations && typeof variations === 'object' && !Array.isArray(variations)) {
    const variationEntries = Object.entries(variations);

    if (variationEntries.length === 0) {
      return (
        <div className="ProductVariationsTable">
          <h3 className="ProductVariationsTable__title">Existencias</h3>
          <p className="empty_inventory">No hay información de stock disponible para este producto.</p>
        </div>
      );
    }
    
    // Renderiza la tabla con los datos reales de stock.
    return (
      <div className="ProductVariationsTable">
        <h3 className="ProductVariationsTable__title">Existencias Disponibles</h3>
        <table className="ProductVariationsTable__table">
          <thead>
            <tr>
              <th>Color / Variación</th>
              <th>Cantidad Disponible</th>
            </tr>
          </thead>
          <tbody>
            {variationEntries.map(([key, value]) => (
              <tr key={key}>
                <td>{key}</td>
                <td>{String(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // --- Caso Específico: Para bodegas como Marpico que usan un array de objetos ---
  // Mantenemos esta lógica para cuando construyamos el adaptador de Marpico.
  if (warehouse === 'Marpico' && Array.isArray(variations)) {
    return (
      <div className="ProductVariationsTable">
        <h3 className="ProductVariationsTable__title">Existencias en-stock</h3>
        <table className="ProductVariationsTable__table">
          <thead>
            <tr>
              <th>Variedad</th>
              <th>Código</th>
              <th>Disponibles</th>
              {/* Puedes añadir más columnas específicas para Marpico aquí */}
            </tr>
          </thead>
          <tbody>
            {variations.map((variation, index) => (
              <tr key={variation.Codigo || index}>
                <td>{variation.Variedad}</td>
                <td>{variation.Codigo}</td>
                <td>{variation['Disponibles en inventario'] || variation['Disponibles en Inventario']}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // --- Caso por Defecto (Fallback) ---
  // Se muestra si 'variations' es nulo, indefinido o tiene un formato no reconocido.
  return (
    <div className="ProductVariationsTable">
      <h3 className="ProductVariationsTable__title">Existencias</h3>
      <p className="empty_inventory">Información de stock no disponible o en formato no reconocido.</p>
    </div>
  );
};

export default ProductVariationsTable;