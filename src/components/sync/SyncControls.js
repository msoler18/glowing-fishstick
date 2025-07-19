import React from 'react';

const SyncControls = ({ onSync, isSyncing }) => {
  const providers = ['cdo', 'promoopcion', 'marpico', 'shopify', 'catalogos'];

  return (
    <div className="sync-controls">
      <h2>Selecciona el proveedor a sincronizar</h2>
      <div className="sync-controls__buttons">
        {providers.map(provider => (
          <button
            key={provider}
            onClick={() => onSync(provider)}
            disabled={isSyncing}
            className="btn btn-primary"
          >
            {isSyncing ? 'Syncing...' : `Sync ${provider.charAt(0).toUpperCase() + provider.slice(1)}`}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SyncControls;