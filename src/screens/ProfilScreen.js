import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';
import LoadingSpinner from '../components/LoadingSpinner';
import { loadSession, clearSession, loadTransactions, loadProducts } from '../services/storage';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfilScreen({ navigation }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ products: 0, transactions: 0 });

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  async function fetchProfile() {
    setLoading(true);
    const [user, products, transactions] = await Promise.all([
      loadSession(),
      loadProducts(),
      loadTransactions(),
    ]);
    setSession(user);
    setStats({ products: products.length, transactions: transactions.length });
    setLoading(false);
  }

  function handleLogout() {
    Alert.alert('Keluar', 'Yakin ingin logout?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Logout', style: 'destructive', onPress: async () => {
          await clearSession();
          navigation.replace('Login');
        },
      },
    ]);
  }

  if (loading) {
    return <SafeAreaView style={styles.container} edges={['top']}><LoadingSpinner label="Memuat profil..." /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.avatarWrap}>
        <Text style={styles.avatar}>🏪</Text>
      </View>
      <Text style={styles.name}>{session?.username || 'Pemilik Warung'}</Text>
      <Text style={styles.since}>
        Bergabung sejak {session?.loginAt ? new Date(session.loginAt).toLocaleDateString('id-ID') : '-'}
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{stats.products}</Text>
          <Text style={styles.statLabel}>Produk</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{stats.transactions}</Text>
          <Text style={styles.statLabel}>Transaksi</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', paddingTop: 50 },
  avatarWrap: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: colors.card,
    alignItems: 'center', justifyContent: 'center', elevation: 2,
  },
  avatar: { fontSize: 42 },
  name: { fontSize: 20, fontWeight: '800', color: colors.text, marginTop: 14 },
  since: { fontSize: 12, color: colors.textLight, marginTop: 4 },
  statsRow: { flexDirection: 'row', gap: 16, marginTop: 30 },
  statBox: {
    backgroundColor: colors.card, borderRadius: 12, paddingVertical: 16, paddingHorizontal: 26,
    alignItems: 'center', elevation: 1,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.primary },
  statLabel: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  logoutBtn: {
    marginTop: 40, borderWidth: 1, borderColor: colors.danger, borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 40,
  },
  logoutText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
});
