import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { loadTransactions } from '../services/storage';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export default function RiwayatScreen() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [])
  );

  async function fetchTransactions() {
    setLoading(true);
    const data = await loadTransactions();
    setTransactions(data);
    setLoading(false);
  }

  if (loading) {
    return <SafeAreaView style={styles.container} edges={['top']}><LoadingSpinner label="Memuat riwayat..." /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Riwayat Transaksi</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.date}>{formatDate(item.date)}</Text>
              <Text style={styles.total}>{formatRupiah(item.total)}</Text>
            </View>
            {item.items.map((line, idx) => (
              <Text key={idx} style={styles.line}>
                {line.qty}x {line.name} — {formatRupiah(line.price * line.qty)}
              </Text>
            ))}
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon="🧾" title="Belum ada transaksi" subtitle="Checkout dari keranjang untuk mulai mencatat penjualan" />
        }
        contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, padding: 16, paddingBottom: 4 },
  card: {
    backgroundColor: colors.card, borderRadius: 12, padding: 14,
    marginHorizontal: 16, marginVertical: 6, elevation: 1,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  date: { fontSize: 12, color: colors.textLight },
  total: { fontSize: 15, fontWeight: '800', color: colors.primary },
  line: { fontSize: 13, color: colors.text, marginTop: 2 },
});
