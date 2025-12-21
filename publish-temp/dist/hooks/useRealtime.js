"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useRealtime = void 0;
var _react = require("react");
var _Base4UProvider = require("../Base4UProvider");
const useRealtime = (collectionName, options = {}) => {
  const {
    client,
    connected
  } = (0, _Base4UProvider.useBase4U)();
  const [data, setData] = (0, _react.useState)([]);
  const [lastChange, setLastChange] = (0, _react.useState)(null);
  const [loading, setLoading] = (0, _react.useState)(true);
  const [error, setError] = (0, _react.useState)(null);

  // Початкове завантаження даних
  (0, _react.useEffect)(() => {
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
  (0, _react.useEffect)(() => {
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
          setData(prev => prev.map(item => item._id === change.documentId ? change.document : item));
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
  const add = (0, _react.useCallback)(async newData => {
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
  const update = (0, _react.useCallback)(async (id, updates) => {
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
  const remove = (0, _react.useCallback)(async id => {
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
exports.useRealtime = useRealtime;