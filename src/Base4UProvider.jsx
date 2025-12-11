import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Base4UClient from './Base4UClient';

const Base4UContext = createContext(null);

export const Base4UProvider = ({ apiKey, baseURL, children, autoConnect = true }) => {
  const [client, setClient] = useState(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const newClient = new Base4UClient(apiKey, { baseURL });

    // Підписка на події
    newClient.on('connected', () => {
      setConnected(true);
      setError(null);
    });

    newClient.on('disconnected', () => {
      setConnected(false);
    });

    newClient.on('error', (err) => {
      setError(err);
    });

    setClient(newClient);

    // Автоматичне підключення
    if (autoConnect) {
      newClient.connect().catch(err => {
        console.error('Failed to connect:', err);
        setError(err);
      });
    }

    // Cleanup при розмонтуванні
    return () => {
      if (newClient) {
        newClient.disconnect();
      }
    };
  }, [apiKey, baseURL, autoConnect]);

  const connect = useCallback(async () => {
    if (client && !connected) {
      try {
        await client.connect();
      } catch (err) {
        setError(err);
        throw err;
      }
    }
  }, [client, connected]);

  const disconnect = useCallback(() => {
    if (client) {
      client.disconnect();
    }
  }, [client]);

  const value = {
    client,
    connected,
    error,
    connect,
    disconnect
  };

  return (
    <Base4UContext.Provider value={value}>
      {children}
    </Base4UContext.Provider>
  );
};

export const useBase4U = () => {
  const context = useContext(Base4UContext);
  if (!context) {
    throw new Error('useBase4U must be used within Base4UProvider');
  }
  return context;
};