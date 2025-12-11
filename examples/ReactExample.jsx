import React from 'react';
import { Base4UProvider, useRealtime, useBase4U } from '@base4u/client';

// Компонент зі статусом підключення
function ConnectionStatus() {
  const { connected, error } = useBase4U();

  return (
    <div style={{ padding: 10, background: connected ? '#d4edda' : '#f8d7da' }}>
      {connected ? '🟢 Підключено' : '🔴 Відключено'}
      {error && <div>Помилка: {error.message}</div>}
    </div>
  );
}

// Компонент списку користувачів з real-time оновленнями
function UsersList() {
  const { data, loading, error, add, update, remove } = useRealtime('users');
  const [newName, setNewName] = React.useState('');
  const [newEmail, setNewEmail] = React.useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await add({
        name: newName,
        email: newEmail,
        createdAt: new Date()
      });
      setNewName('');
      setNewEmail('');
    } catch (err) {
      console.error('Failed to add:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await remove(id);
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  if (loading) return <div>Завантаження...</div>;
  if (error) return <div>Помилка: {error}</div>;

  return (
    <div>
      <h2>Користувачі ({data.length})</h2>

      {/* Форма додавання */}
      <form onSubmit={handleAdd} style={{ marginBottom: 20 }}>
        <input
          type="text"
          placeholder="Ім'я"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          required
        />
        <button type="submit">Додати</button>
      </form>

      {/* Список */}
      <ul>
        {data.map((user) => (
          <li key={user._id}>
            <strong>{user.name}</strong> - {user.email}
            <button onClick={() => handleDelete(user._id)}>Видалити</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Головний компонент
function App() {
  return (
    <Base4UProvider
      apiKey="твій_api_key"
      baseURL="http://localhost:3001"
      autoConnect={true}
    >
      <div style={{ padding: 20 }}>
        <h1>Base4U React Example</h1>
        <ConnectionStatus />
        <UsersList />
      </div>
    </Base4UProvider>
  );
}

export default App;