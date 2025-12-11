import { useState, useEffect, useCallback } from 'react';
import { useBase4U } from '../Base4UProvider';

export const useDocument = (collectionName, documentId) => {
  const { client, connected } = useBase4U();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDocument = useCallback(async () => {
    if (!client || !connected || !documentId) return;

    setLoading(true);
    setError(null);

    try {
      const collection = client.collection(collectionName);
      const response = await collection.getById(documentId);
      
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
  }, [client, connected, collectionName, documentId]);

  useEffect(() => {
    fetchDocument();
  }, [fetchDocument]);

  const update = useCallback(async (updates) => {
    if (!client || !documentId) return;

    try {
      const collection = client.collection(collectionName);
      const response = await collection.update(documentId, updates);
      
      if (response.success) {
        setData(response.data);
        return response.data;
      }
      throw new Error(response.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [client, collectionName, documentId]);

  const remove = useCallback(async () => {
    if (!client || !documentId) return;

    try {
      const collection = client.collection(collectionName);
      const response = await collection.delete(documentId);
      
      if (response.success) {
        setData(null);
        return true;
      }
      throw new Error(response.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [client, collectionName, documentId]);

  return {
    data,
    loading,
    error,
    refetch: fetchDocument,
    update,
    remove
  };
};