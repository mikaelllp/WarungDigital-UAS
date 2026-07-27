import React, { useState } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import colors from '../constants/colors';
import { loadCart, saveCart } from '../services/storage';
import { SafeAreaView } from 'react-native-safe-area-context';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

export default function ProductDetailScreen({ route, navigation }) {
  // Parameter dikirim dari KatalogScreen via navigation
  const { product } = route.params;
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);

  async function handleAddToCart() {
    setAdding(true);
    const cart = await loadCart();
    const existing = cart.find((c) => c.productId === product.id);
    let updatedCart;
    if (existing) {
      updatedCart = cart.map((c) =>
        c.productId === product.id ? { ...c, qty: c.qty + qty } : c
      );
    } else {
      updatedCart = [...cart, { productId: product.id, qty }];
    }
    await saveCart(updatedCart);
    setAdding(false);
    Alert.alert('Berhasil', `${qty}x ${product.name} ditambahkan ke keranjang`, [
      { text: 'Lihat Keranjang', onPress: () => navigation.navigate('Main', { screen: 'Keranjang' }) },
      { text: 'OK', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={{ fontSize: 48 }}>🛍️</Text>
        </View>
      )}

      <View style={styles.body}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.price}>{formatRupiah(product.price)}</Text>
        <Text style={styles.stock}>Stok tersedia: {product.stock}</Text>

        <View style={styles.qtyRow}>
          <Text style={styles.qtyLabel}>Jumlah:</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
            <Text style={styles.qtyBtnText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.qtyValue}>{qty}</Text>
          <TouchableOpacity style={styles.qtyBtn} onPress={() => setQty((q) => q + 1)}>
            <Text style={styles.qtyBtnText}>+</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart} disabled={adding}>
          <Text style={styles.addBtnText}>{adding ? 'Menambahkan...' : 'Tambah ke Keranjang'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  image: { width: '100%', height: 240, backgroundColor: colors.border },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 },
  name: { fontSize: 22, fontWeight: '800', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.primary, marginTop: 6 },
  stock: { fontSize: 13, color: colors.textLight, marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24, gap: 14 },
  qtyLabel: { fontSize: 14, color: colors.text, marginRight: 4 },
  qtyBtn: {
    width: 34, height: 34, borderRadius: 8, backgroundColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  qtyBtnText: { fontSize: 18, fontWeight: '700', color: colors.text },
  qtyValue: { fontSize: 16, fontWeight: '700', minWidth: 24, textAlign: 'center' },
  addBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 30 },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 15 },
});
