"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = exports.Collection = void 0;
var _socket = require("socket.io-client");
class Base4UClient {
  constructor(apiKey, options = {}) {
    this.apiKey = apiKey;
    this.baseURL = options.baseURL || 'http://localhost:3001';
    this.socket = null;
    this.connected = false;
    this.eventHandlers = new Map();
  }

  // Підключення до WebSocket
  connect() {
    return new Promise((resolve, reject) => {
      if (this.socket && this.connected) {
        resolve();
        return;
      }
      this.socket = (0, _socket.io)(this.baseURL, {
        auth: {
          apiKey: this.apiKey
        },
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5
      });
      this.socket.on('connect', () => {
        console.log('✅ Connected to Base4U');
        this.connected = true;
        this._triggerEvent('connected');
        resolve();
      });
      this.socket.on('connect_error', error => {
        console.error('❌ Connection error:', error.message);
        this._triggerEvent('error', error);
        reject(error);
      });
      this.socket.on('disconnect', reason => {
        console.log('📴 Disconnected from Base4U:', reason);
        this.connected = false;
        this._triggerEvent('disconnected', reason);
      });
      this.socket.on('reconnect', attemptNumber => {
        console.log('🔄 Reconnected after', attemptNumber, 'attempts');
        this._triggerEvent('reconnected', attemptNumber);
      });
      this.socket.on('error', error => {
        console.error('❌ Socket error:', error);
        this._triggerEvent('error', error);
      });
    });
  }

  // Відключення
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.connected = false;
      this.eventHandlers.clear();
    }
  }

  // Підписка на системні події
  on(event, handler) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event).push(handler);
  }

  // Відписка від системних подій
  off(event, handler) {
    if (this.eventHandlers.has(event)) {
      const handlers = this.eventHandlers.get(event);
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  // Внутрішній метод для тригеру подій
  _triggerEvent(event, data) {
    if (this.eventHandlers.has(event)) {
      this.eventHandlers.get(event).forEach(handler => handler(data));
    }
  }

  // Отримати колекцію
  collection(name) {
    return new Collection(name, this);
  }

  // Перевірка з'єднання
  async ping() {
    if (!this.socket || !this.connected) {
      throw new Error('Not connected');
    }
    return new Promise(resolve => {
      this.socket.emit('ping');
      this.socket.once('pong', data => {
        resolve(data);
      });
    });
  }

  // Отримати статус
  getStatus() {
    return {
      connected: this.connected,
      apiKey: this.apiKey.substring(0, 10) + '...',
      baseURL: this.baseURL
    };
  }
}
class Collection {
  constructor(name, client) {
    this.name = name;
    this.client = client;
  }

  // REST API методи

  async add(data) {
    const response = await fetch(`${this.client.baseURL}/data/${this.name}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.client.apiKey
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async addMany(documents) {
    const response = await fetch(`${this.client.baseURL}/data/${this.name}/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.client.apiKey
      },
      body: JSON.stringify({
        documents
      })
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async get(query = {}) {
    const params = new URLSearchParams(query);
    const response = await fetch(`${this.client.baseURL}/data/${this.name}?${params}`, {
      headers: {
        'X-API-Key': this.client.apiKey
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async getById(id) {
    const response = await fetch(`${this.client.baseURL}/data/${this.name}/${id}`, {
      headers: {
        'X-API-Key': this.client.apiKey
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async update(id, data) {
    const response = await fetch(`${this.client.baseURL}/data/${this.name}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.client.apiKey
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async patch(id, data) {
    const response = await fetch(`${this.client.baseURL}/data/${this.name}/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.client.apiKey
      },
      body: JSON.stringify(data)
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async delete(id) {
    const response = await fetch(`${this.client.baseURL}/data/${this.name}/${id}`, {
      method: 'DELETE',
      headers: {
        'X-API-Key': this.client.apiKey
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }
  async count(query = {}) {
    const params = new URLSearchParams(query);
    const response = await fetch(`${this.client.baseURL}/data/${this.name}/count?${params}`, {
      headers: {
        'X-API-Key': this.client.apiKey
      }
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  // Real-time методи

  onSnapshot(callback, options = {}) {
    if (!this.client.socket) {
      throw new Error('Not connected. Call connect() first.');
    }

    // Підписуємося на колекцію
    this.client.socket.emit('subscribe', {
      collection: this.name
    });

    // Слухаємо зміни
    const changeHandler = change => {
      if (change.collection === this.name) {
        callback(change, null);
      }
    };

    // Слухаємо помилки
    const errorHandler = error => {
      callback(null, error);
    };
    this.client.socket.on('change', changeHandler);
    this.client.socket.on('error', errorHandler);

    // Повертаємо функцію відписки
    return () => {
      this.client.socket.emit('unsubscribe', {
        collection: this.name
      });
      this.client.socket.off('change', changeHandler);
      this.client.socket.off('error', errorHandler);
    };
  }

  // Слухати тільки вставки
  onInsert(callback) {
    return this._onOperationType('insert', callback);
  }

  // Слухати тільки оновлення
  onUpdate(callback) {
    return this._onOperationType('update', callback);
  }

  // Слухати тільки видалення
  onDelete(callback) {
    return this._onOperationType('delete', callback);
  }
  _onOperationType(operationType, callback) {
    if (!this.client.socket) {
      throw new Error('Not connected. Call connect() first.');
    }
    this.client.socket.emit('subscribe', {
      collection: this.name
    });
    const handler = change => {
      if (change.collection === this.name) {
        callback(change, null);
      }
    };
    const errorHandler = error => {
      callback(null, error);
    };
    this.client.socket.on(operationType, handler);
    this.client.socket.on('error', errorHandler);
    return () => {
      this.client.socket.emit('unsubscribe', {
        collection: this.name
      });
      this.client.socket.off(operationType, handler);
      this.client.socket.off('error', errorHandler);
    };
  }
}
exports.Collection = Collection;
var _default = exports.default = Base4UClient;