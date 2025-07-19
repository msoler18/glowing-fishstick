import React from 'react';

const SyncControls = ({ onSync, isSyncing, isConnected }) => {
  const providers = ['cdo', 'promoopcion', 'marpico', 'shopify', 'catalogos'];

  return (
    <div className="sync-controls">
      {/* Título original del screenshot */}
      <h2>SELECCIONA EL PROVEEDOR A SINCRONIZAR</h2>
      <div className="sync-controls__buttons">
        {providers.map(provider => (
          <button
            key={provider}
            onClick={() => onSync(provider)}
            // --- LÓGICA DE DESACTIVACIÓN MEJORADA ---
            disabled={isSyncing || !isConnected}
            title={!isConnected ? 'Connecting to server...' : `Sync ${provider}`}
            className="btn btn-primary"
          >
            {isSyncing ? 'SYNCING...' : `SYNC ${provider.toUpperCase()}`}
          </button>
        ))}
      </div>
      {!isConnected && <p style={{marginTop: '1rem', color: '#888'}}>Waiting for server connection...</p>}
    </div>
  );
};

export default SyncControls;