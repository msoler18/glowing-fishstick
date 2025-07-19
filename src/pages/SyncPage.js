import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

import SyncControls from '../components/sync/SyncControls';
import LogViewer from '../components/sync/LogViewer';
import SyncSummary from '../components/sync/SyncSummary';

import '../styles/pages/SyncPage.scss'; 

const API_URL = process.env.REACT_APP_API_URL;
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL; 

const SyncPage = () => {
    const [logs, setLogs] = useState([]);
    const [summary, setSummary] = useState(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [error, setError] = useState('');
    const [isConnected, setIsConnected] = useState(false); 

    useEffect(() => {
        if (!process.env.REACT_APP_SOCKET_URL) {
            setError('Socket URL is not configured. Please check environment variables.');
            return;
        }

        const socket = io(process.env.REACT_APP_SOCKET_URL);

        // --- MANEJO DEL ESTADO DE CONEXIÓN ---
        socket.on('connect', () => setIsConnected(true));
        socket.on('disconnect', () => setIsConnected(false));
        // ------------------------------------

        socket.on('log', (logEntry) => setLogs(prev => [...prev, logEntry]));
        socket.on('summary', (summaryData) => {
            setSummary(summaryData);
            setIsSyncing(false);
        });
        socket.on('connect_error', () => setError('Cannot connect to WebSocket server. Is it running?'));

        return () => socket.disconnect();
    }, []);
    
    // ... (handleSync function sin cambios)
    const handleSync = async (provider) => {
        // ...
    };

    return (
        <div className="sync-page container">
            <header className="sync-page__header">
                {/* Título original del screenshot */}
                <h1>BOARD PARA SINCRONIZACIÓN DE PRODUCTOS</h1>
            </header>
            
            {error && <div className="alert alert-danger">{error}</div>}

            {/* Pasamos el estado de conexión a los controles */}
            <SyncControls onSync={handleSync} isSyncing={isSyncing} isConnected={isConnected} />
            <LogViewer logs={logs} isSyncing={isSyncing} />
            <SyncSummary summary={summary} />
        </div>
    );
};

export default SyncPage;