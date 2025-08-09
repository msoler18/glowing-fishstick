import React, { useEffect, useRef } from 'react';
import '../../styles/components/LogViewer.scss';

const LogViewer = ({ logs, isSyncing }) => {
  const logContainerRef = useRef(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="log-viewer">
      <h3>Resumen proceso...</h3>
      <pre ref={logContainerRef} className="log-viewer__pre">
        {logs.map((log, index) => (
          <div key={index} className={`log-entry log-entry--${log.level}`}>
            <span className="log-entry__timestamp">{new Date(log.timestamp).toLocaleTimeString()}</span>
            <span className="log-entry__provider">[{log.provider}]</span>
            <span className="log-entry__message">{log.message}</span>
          </div>
        ))}
        {isSyncing && logs.length > 0 && (
          <div className="log-entry log-entry--info">
            <strong>Sincronización en proceso...</strong>
          </div>
        )}
      </pre>
    </div>
  );
};

export default LogViewer;