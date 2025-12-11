import React from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet } from 'react-native';
import { Base4UProvider, useRealtime, useBase4U } from '@base4u/client';

// Компонент статусу
function ConnectionStatus() {
  const { connected } = useBase4U();

  return (
    <View style={[styles.status, { backgroundColor: connected ? '#d4edda' : '#f8d7da' }]}>
      <Text>{connected ? '🟢 Підключено' : '🔴 Відключено'}</Text>
    </View>
  );
}

// Компонент списку
function UsersList() {
  const { data, loading, add, remove } = useRealtime('users');
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');

  const handleAdd = async () => {
    if (!name || !email) return;

    try {
      await add({ name, email, createdAt: new Date() });
      setName('');
      setEmail('');
    } catch (err) {
      console.error('Failed to add:', err);
    }
  };

  if (loading) {
    return <Text>Завантаження...</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Користувачі ({data.length})</Text>

      {/* Форма */}
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          placeholder="Ім'я"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <Button title="Додати" onPress={handleAdd} />
      </View>

      {/* Список */}
      <FlatList
        data={data}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <View style={styles.userItem}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
            </View>
            <Button title="Видалити" onPress={() => remove(item._id)} color="red" />
          </View>
        )}
      />
    </View>
  );
}

// Головний компонент
export default function App() {
  return (
    <Base4UProvider
      apiKey="твій_api_key"
      baseURL="http://твій_сервер:3001"
      autoConnect={true}
    >
      <View style={styles.app}>
        <Text style={styles.header}>Base4U React Native</Text>
        <ConnectionStatus />
        <UsersList />
      </View>
    </Base4UProvider>
  );
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    paddingTop: 50,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  status: {
    padding: 10,
    margin: 10,
    borderRadius: 5,
  },
  container: {
    flex: 1,
    padding: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  form: {
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 10,
    marginBottom: 10,
    borderRadius: 5,
  },
  userItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
  },
});