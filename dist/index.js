"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
Object.defineProperty(exports, "Base4UClient", {
  enumerable: true,
  get: function () {
    return _Base4UClient.default;
  }
});
Object.defineProperty(exports, "Base4UProvider", {
  enumerable: true,
  get: function () {
    return _Base4UProvider.Base4UProvider;
  }
});
Object.defineProperty(exports, "useBase4U", {
  enumerable: true,
  get: function () {
    return _Base4UProvider.useBase4U;
  }
});
Object.defineProperty(exports, "useCollection", {
  enumerable: true,
  get: function () {
    return _useCollection.useCollection;
  }
});
Object.defineProperty(exports, "useDocument", {
  enumerable: true,
  get: function () {
    return _useDocument.useDocument;
  }
});
Object.defineProperty(exports, "useRealtime", {
  enumerable: true,
  get: function () {
    return _useRealtime.useRealtime;
  }
});
var _Base4UClient = _interopRequireDefault(require("./Base4UClient"));
var _Base4UProvider = require("./Base4UProvider");
var _useCollection = require("./hooks/useCollection");
var _useDocument = require("./hooks/useDocument");
var _useRealtime = require("./hooks/useRealtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }