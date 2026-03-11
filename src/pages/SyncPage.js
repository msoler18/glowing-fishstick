import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';

import SyncControls from '../components/sync/SyncControls';
import LogViewer from '../components/sync/LogViewer';
import SyncSummary from '../components/sync/SyncSummary';

import '../styles/pages/SyncPage.scss';

// Asegúrate de que estas variables estén en tu .env del frontend
const API_URL = process.env.REACT_APP_API_URL;
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL;

const SyncPage = () => {
    const [logs, setLogs] = useState([]);
    const [summary, setSummary] = useState(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [error, setError] = useState('');
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // 1. Verificar que la variable de entorno exista antes de conectar
        if (!SOCKET_URL) {
            setError('Socket URL is not configured. Please check environment variables.');
            return;
        }

        // 2. Conectar al socket, forzando 'websocket' como transporte principal
        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'] // <-- La corrección clave
        });

        // 3. Configurar todos los listeners de eventos del socket
        socket.on('connect', () => {
            console.log('WebSocket connection established!');
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('WebSocket disconnected.');
            setIsConnected(false);
        });

        socket.on('connect_error', (err) => {
            setError(`Cannot connect to WebSocket server: ${err.message}`);
        });

        socket.on('log', (logEntry) => {
            setLogs(prev => [...prev, logEntry]);
        });
        
        socket.on('summary', (summaryData) => {
            setSummary(summaryData);
            setIsSyncing(false); // La sincronización ha terminado
        });

        // 4. Función de limpieza para desconectar el socket cuando el componente se desmonte. 
        return () => {
            socket.disconnect();
        };
    }, []); // El array vacío asegura que este efecto se ejecute solo una vez

    // 5. Función completa para manejar el inicio de la sincronización
    const handleSync = async (provider) => {
        const token = localStorage.getItem('admToken');
        if (!token) {
            setError('Admin token not found. Please log in again.');
            return;
        }

        // Resetear el estado para la nueva sincronización
        setIsSyncing(true);
        setLogs([]);
        setSummary(null);
        setError('');

        try {
            // Iniciar la tarea en el backend (no esperamos la respuesta final aquí)
            await axios.post(`${API_URL}/admin/sync/${provider}`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            // Añadir un log inicial para feedback inmediato al usuario
            setLogs([{
                provider: 'System',
                message: `Sync request for '${provider}' accepted. Waiting for logs...`,
                level: 'info',
                timestamp: new Date().toISOString()
            }]);

        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Failed to start sync process.';
            setError(errorMessage);
            setIsSyncing(false); // Si la petición inicial falla, detenemos el estado de "syncing"
        }
    };

    return (
        <div className="sync-page container">
            <header className="sync-page__header">
                <h1>Tablero de sincronización bodegas - Genius En - Stock</h1>
            </header>

            <div className="sync-page__admin-nav">
                <Link to="/admin/category-mappings" className="btn btn-secondary me-2">Mapeo categorías</Link>
                <Link to="/admin/products" className="btn btn-secondary">
                  Gestionar Productos
                </Link>
            </div>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <SyncControls onSync={handleSync} isSyncing={isSyncing} isConnected={isConnected} />
            <LogViewer logs={logs} isSyncing={isSyncing} />
            <SyncSummary summary={summary} />
        </div>
    );
};

export default SyncPage;