import { useState, useEffect, useCallback } from 'react';
import { useBase4U } from '../Base4UProvider';

export const useRealtime = (collectionName, options = {}) => {
  const { client, connected } = useBase4U();
  const [data, setData] = useState([]);
  const [lastChange, setLastChange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Початкове завантаження даних
  useEffect(() => {
    if (!client || !connected) return;

    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const collection = client.collection(collectionName);
        const response = await collection.get(options.query || {});
        
        if (response.success) {
          setData(response.data);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [client, connected, collectionName]);

  // Real-time підписка
  useEffect(() => {
    if (!client || !connected) return;

    const collection = client.collection(collectionName);

    const unsubscribe = collection.onSnapshot((change, err) => {
      if (err) {
        setError(err.message);
        return;
      }

      setLastChange(change);

      // Оновлюємо локальні дані в залежності від типу операції
      switch (change.operationType) {
        case 'insert':
          setData(prev => {
            // Перевіряємо, чи документ вже існує
            const exists = prev.some(item => item._id === change.document._id);
            if (exists) return prev;
            return [...prev, change.document];
          });
          break;

        case 'update':
        case 'replace':
          setData(prev => prev.map(item =>
            item._id === change.documentId ? change.document : item
          ));
          break;

        case 'delete':
          setData(prev => prev.filter(item => item._id !== change.documentId));
          break;

        default:
          break;
      }
    });

    return () => {
      unsubscribe();
    };
  }, [client, connected, collectionName]);

  const add = useCallback(async (newData) => {
    if (!client) return;

    try {
      const collection = client.collection(collectionName);
      const response = await collection.add(newData);
      
      if (response.success) {
        return response.data;
      }
      throw new Error(response.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [client, collectionName]);

  const update = useCallback(async (id, updates) => {
    if (!client) return;

    try {
      const collection = client.collection(collectionName);
      const response = await collection.update(id, updates);
      
      if (response.success) {
        return response.data;
      }
      throw new Error(response.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [client, collectionName]);

  const remove = useCallback(async (id) => {
    if (!client) return;

    try {
      const collection = client.collection(collectionName);
      const response = await collection.delete(id);
      
      if (response.success) {
        return true;
      }
      throw new Error(response.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [client, collectionName]);

  return {
    data,
    loading,
    error,
    lastChange,
    add,
    update,
    remove
  };
};