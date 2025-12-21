"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useDocument = void 0;
var _react = require("react");
var _Base4UProvider = require("../Base4UProvider");
const useDocument = (collectionName, documentId) => {
  const {
    client,
    connected
  } = (0, _Base4UProvider.useBase4U)();
  const [data, setData] = (0, _react.useState)(null);
  const [loading, setLoading] = (0, _react.useState)(true);
  const [error, setError] = (0, _react.useState)(null);
  const fetchDocument = (0, _react.useCallback)(async () => {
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
  (0, _react.useEffect)(() => {
    fetchDocument();
  }, [fetchDocument]);
  const update = (0, _react.useCallback)(async updates => {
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
  const remove = (0, _react.useCallback)(async () => {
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
exports.useDocument = useDocument;