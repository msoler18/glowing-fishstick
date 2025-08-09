import React from 'react';
import '../../styles/components/SyncSummary.scss';

const SyncSummary = ({ summary }) => {
  if (!summary) return null;

  return (
    <div className="sync-summary">
      <h3>Sincronización completada!</h3>
      <div className="sync-summary__card">
        <h4>Resumen para: {summary.provider}</h4>
        <p><strong>Productos creados:</strong> {summary.created}</p>
        <p><strong>Productos actualizados:</strong> {summary.updated}</p>
        <p><strong>Productos ignorados:</strong> {summary.skipped || 0}</p>
        <p className={summary.errors > 0 ? 'text-danger' : 'text-success'}>
          <strong>Errores:</strong> {summary.errors}
        </p>
        {summary.errors > 0 && (
          <div className="sync-summary__errors">
            <h5>Detalle de errores:</h5>
            <ul>
              {summary.errorDetails.map((err, i) => (
                <li key={i}>
                  <strong>Ref:</strong> {err.reference || 'N/A'} - {err.error}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default SyncSummary;