"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.useBase4U = exports.Base4UProvider = void 0;
var _react = _interopRequireWildcard(require("react"));
var _Base4UClient = _interopRequireDefault(require("./Base4UClient"));
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
function _interopRequireWildcard(e, t) { if ("function" == typeof WeakMap) var r = new WeakMap(), n = new WeakMap(); return (_interopRequireWildcard = function (e, t) { if (!t && e && e.__esModule) return e; var o, i, f = { __proto__: null, default: e }; if (null === e || "object" != typeof e && "function" != typeof e) return f; if (o = t ? n : r) { if (o.has(e)) return o.get(e); o.set(e, f); } for (const t in e) "default" !== t && {}.hasOwnProperty.call(e, t) && ((i = (o = Object.defineProperty) && Object.getOwnPropertyDescriptor(e, t)) && (i.get || i.set) ? o(f, t, i) : f[t] = e[t]); return f; })(e, t); }
const Base4UContext = /*#__PURE__*/(0, _react.createContext)(null);
const Base4UProvider = ({
  apiKey,
  baseURL,
  children,
  autoConnect = true
}) => {
  const [client, setClient] = (0, _react.useState)(null);
  const [connected, setConnected] = (0, _react.useState)(false);
  const [error, setError] = (0, _react.useState)(null);
  (0, _react.useEffect)(() => {
    const newClient = new _Base4UClient.default(apiKey, {
      baseURL
    });

    // Підписка на події
    newClient.on('connected', () => {
      setConnected(true);
      setError(null);
    });
    newClient.on('disconnected', () => {
      setConnected(false);
    });
    newClient.on('error', err => {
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
  const connect = (0, _react.useCallback)(async () => {
    if (client && !connected) {
      try {
        await client.connect();
      } catch (err) {
        setError(err);
        throw err;
      }
    }
  }, [client, connected]);
  const disconnect = (0, _react.useCallback)(() => {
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
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(Base4UContext.Provider, {
    value: value,
    children: children
  });
};
exports.Base4UProvider = Base4UProvider;
const useBase4U = () => {
  const context = (0, _react.useContext)(Base4UContext);
  if (!context) {
    throw new Error('useBase4U must be used within Base4UProvider');
  }
  return context;
};
exports.useBase4U = useBase4U;