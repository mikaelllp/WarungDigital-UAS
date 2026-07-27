import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import colors from '../constants/colors';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { loadCart, saveCart, clearCart, loadProducts, addTransaction } from '../services/storage';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

export default function KeranjangScreen() {
  // Minimal 3 state berbeda
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchCart();
    }, [])
  );

  async function fetchCart() {
    setLoading(true);
    const [cart, products] = await Promise.all([loadCart(), loadProducts()]);
    const merged = cart
      .map((c) => {
        const product = products.find((p) => p.id === c.productId);
        return product ? { ...product, qty: c.qty } : null;
      })
      .filter(Boolean);
    setCartItems(merged);
    setLoading(false);
  }

  function updateQty(productId, delta) {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, qty: Math.max(0, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  async function persistCart(items) {
    const cartToSave = items.map((i) => ({ productId: i.id, qty: i.qty }));
    await saveCart(cartToSave);
  }

  function handleQtyChange(productId, delta) {
    updateQty(productId, delta);
  }

  const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

  async function handleCheckout() {
    if (cartItems.length === 0) return;
    setCheckingOut(true);
    await persistCart(cartItems);

    const transaction = {
      id: 'trx' + Date.now(),
      date: new Date().toISOString(),
      items: cartItems.map((i) => ({ name: i.name, qty: i.qty, price: i.price })),
      total,
    };
    await addTransaction(transaction);
    await clearCart();
    setCartItems([]);
    setCheckingOut(false);
    Alert.alert('Transaksi Berhasil', `Total ${formatRupiah(total)} telah dicatat ke riwayat.`);
  }

  if (loading) {
    return <SafeAreaView style={styles.container} edges={['top']}><LoadingSpinner label="Memuat keranjang..." /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.title}>Keranjang Belanja</Text>

      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>{formatRupiah(item.price)} x {item.qty}</Text>
            </View>
            <View style={styles.qtyControls}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(item.id, -1)}>
                <Text style={styles.qtyBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{item.qty}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => handleQtyChange(item.id, 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState icon="🛒" title="Keranjang kosong" subtitle="Tambahkan produk dari katalog" />
        }
        contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
      />

      {cartItems.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatRupiah(total)}</Text>
          </View>
          <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout} disabled={checkingOut}>
            <Text style={styles.checkoutText}>{checkingOut ? 'Memproses...' : 'Checkout'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  title: { fontSize: 22, fontWeight: '800', color: colors.text, padding: 16, paddingBottom: 4 },
  row: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
    borderRadius: 12, padding: 14, marginHorizontal: 16, marginVertical: 6, elevation: 1,
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  price: { fontSize: 13, color: colors.textLight, marginTop: 3 },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  qtyBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 16, fontWeight: '700', color: colors.text },
  qtyValue: { fontSize: 14, fontWeight: '700', minWidth: 18, textAlign: 'center' },
  footer: { padding: 18, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.card },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  totalLabel: { fontSize: 16, color: colors.text, fontWeight: '600' },
  totalValue: { fontSize: 18, color: colors.primary, fontWeight: '800' },
  checkoutBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  checkoutText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
