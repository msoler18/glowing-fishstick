import React from 'react';
import '../styles/components/SortDropdown.scss';

const SortDropdown = ({ onSortChange }) => {
  return (
    <div className="SortDropdown">
      <select onChange={(e) => onSortChange(e.target.value)} className="SortDropdown__select">
        <option value="">Ordenar por</option>
        <option value="alphabetical_asc">Alfabéticamente, A-Z</option>
        <option value="alphabetical_desc">Alfabéticamente, Z-A</option>
        <option value="date_new_old">Fecha, nuevo a antiguo</option>
        <option value="date_old_new">Fecha, antiguo a nuevo</option>
      </select>
    </div>
  );
};

export default SortDropdown;
