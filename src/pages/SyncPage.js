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

    useEffect(() => {
        if (!SOCKET_URL) {
            setError('Socket URL is not configured. Please check environment variables.');
            return;
        }

        const socket = io(SOCKET_URL);

        socket.on('connect', () => console.log('Connected to backend WebSocket!'));
        socket.on('log', (logEntry) => setLogs(prev => [...prev, logEntry]));
        socket.on('summary', (summaryData) => {
            setSummary(summaryData);
            setIsSyncing(false);
        });
        socket.on('connect_error', () => setError('Cannot connect to WebSocket server. Is it running and is the URL correct?'));

        return () => socket.disconnect();
    }, []);
    
    const handleSync = async (provider) => {
        const token = localStorage.getItem('admToken'); 
        if (!token) {
            setError('Admin token not found. Please log in again.');
            return;
        }

        setIsSyncing(true);
        setLogs([]);
        setSummary(null);
        setError('');

        try {
            await axios.post(`${API_URL}/admin/sync/${provider}`, {}, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            setLogs(prev => [...prev, {
                provider: 'System',
                message: `Sync request for ${provider} accepted. Waiting for logs...`,
                level: 'info',
                timestamp: new Date().toISOString()
            }]);
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Failed to start sync process.';
            setError(errorMessage);
            setIsSyncing(false);
        }
    };

    return (
        <div className="sync-page container">
            <header className="sync-page__header">
                <h1>Board para sincronización de productos</h1>
            </header>
            
            {error && <div className="alert alert-danger">{error}</div>}

            <SyncControls onSync={handleSync} isSyncing={isSyncing} />
            <LogViewer logs={logs} isSyncing={isSyncing} />
            <SyncSummary summary={summary} />
        </div>
    );
};

export default SyncPage;