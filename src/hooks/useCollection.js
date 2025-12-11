import { useState, useEffect, useCallback } from 'react';
import { useBase4U } from '../Base4UProvider';

export const useCollection = (collectionName, query = {}) => {
  const { client, connected } = useBase4U();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    if (!client || !connected) return;

    setLoading(true);
    setError(null);

    try {
      const collection = client.collection(collectionName);
      const response = await collection.get(query);
      
      if (response.success) {
        setData(response.data);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [client, connected, collectionName, JSON.stringify(query)]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const add = useCallback(async (newData) => {
    if (!client) return;

    try {
      const collection = client.collection(collectionName);
      const response = await collection.add(newData);
      
      if (response.success) {
        // Оновлюємо локальні дані
        setData(prev => [...prev, response.data]);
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
        // Оновлюємо локальні дані
        setData(prev => prev.map(item => 
          item._id === id ? response.data : item
        ));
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
        // Видаляємо з локальних даних
        setData(prev => prev.filter(item => item._id !== id));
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
    refetch: fetchData,
    add,
    update,
    remove
  };
};