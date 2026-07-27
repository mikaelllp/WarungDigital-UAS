import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import colors from '../constants/colors';
import { saveSession } from '../services/storage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen({ navigation }) {
  // Minimal 3 state berbeda
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    if (!username.trim()) return 'Nama warung tidak boleh kosong';
    if (username.trim().length < 3) return 'Nama warung minimal 3 karakter';
    if (!password) return 'Password tidak boleh kosong';
    if (password.length < 4) return 'Password minimal 4 karakter';
    return '';
  }

  async function handleLogin() {
    const validationError = validate();
    setError(validationError);
    if (validationError) return;

    setSubmitting(true);
    const ok = await saveSession({ username: username.trim(), loginAt: new Date().toISOString() });
    setSubmitting(false);

    if (ok) {
      navigation.replace('Main');
    } else {
      setError('Gagal menyimpan sesi, coba lagi.');
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.logo}>🛒</Text>
      <Text style={styles.title}>Warung Digital</Text>
      <Text style={styles.subtitle}>Masuk untuk kelola katalog & kasir</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Nama Warung / Pemilik</Text>
        <TextInput
          style={styles.input}
          placeholder="cth. Warung Bu Sari"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="Minimal 4 karakter"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        {/* Conditional rendering: error state */}
        {!!error && <Text style={styles.error}>{error}</Text>}

        <TouchableOpacity
          style={styles.button}
          onPress={handleLogin}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <Text style={styles.buttonText}>Masuk</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center', paddingHorizontal: 28 },
  logo: { fontSize: 56, textAlign: 'center', marginBottom: 6 },
  title: { fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: 13, color: colors.textLight, textAlign: 'center', marginTop: 4, marginBottom: 28 },
  form: { backgroundColor: colors.card, borderRadius: 16, padding: 20, elevation: 2 },
  label: { fontSize: 13, color: colors.text, fontWeight: '600', marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, backgroundColor: '#FFFDFB',
  },
  error: { color: colors.danger, fontSize: 13, marginTop: 12 },
  button: {
    backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 13,
    alignItems: 'center', marginTop: 20,
  },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
