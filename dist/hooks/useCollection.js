"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useCollection = void 0;
var _react = require("react");
var _Base4UProvider = require("../Base4UProvider");
const useCollection = (collectionName, query = {}) => {
  const {
    client,
    connected
  } = (0, _Base4UProvider.useBase4U)();
  const [data, setData] = (0, _react.useState)([]);
  const [loading, setLoading] = (0, _react.useState)(true);
  const [error, setError] = (0, _react.useState)(null);
  const fetchData = (0, _react.useCallback)(async () => {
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
  (0, _react.useEffect)(() => {
    fetchData();
  }, [fetchData]);
  const add = (0, _react.useCallback)(async newData => {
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
  const update = (0, _react.useCallback)(async (id, updates) => {
    if (!client) return;
    try {
      const collection = client.collection(collectionName);
      const response = await collection.update(id, updates);
      if (response.success) {
        // Оновлюємо локальні дані
        setData(prev => prev.map(item => item._id === id ? response.data : item));
        return response.data;
      }
      throw new Error(response.error);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [client, collectionName]);
  const remove = (0, _react.useCallback)(async id => {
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
exports.useCollection = useCollection;