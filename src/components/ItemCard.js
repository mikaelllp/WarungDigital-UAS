import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import colors from '../constants/colors';

function formatRupiah(num) {
  return 'Rp' + Number(num).toLocaleString('id-ID');
}

export default function ItemCard({ product, onPress, onAddToCart, onDelete }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {product.image ? (
        <Image source={{ uri: product.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={{ fontSize: 22 }}>🛍️</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{product.name}</Text>
        <Text style={styles.price}>{formatRupiah(product.price)}</Text>
        <Text style={styles.stock}>Stok: {product.stock}</Text>
      </View>
      <View style={styles.actions}>
        {onAddToCart && (
          <TouchableOpacity style={styles.addBtn} onPress={onAddToCart}>
            <Text style={styles.addBtnText}>+ Keranjang</Text>
          </TouchableOpacity>
        )}
        {onDelete && (
          <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
            <Text style={styles.deleteBtnText}>Hapus</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 10,
    marginHorizontal: 16,
    marginVertical: 6,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  image: { width: 56, height: 56, borderRadius: 8, backgroundColor: colors.border },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  price: { fontSize: 14, color: colors.primary, fontWeight: '700', marginTop: 2 },
  stock: { fontSize: 12, color: colors.textLight, marginTop: 2 },
  actions: { alignItems: 'flex-end' },
  addBtn: { backgroundColor: colors.primary, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  addBtnText: { color: colors.white, fontSize: 11, fontWeight: '600' },
  deleteBtn: { marginTop: 6, paddingHorizontal: 10, paddingVertical: 4 },
  deleteBtnText: { color: colors.danger, fontSize: 11, fontWeight: '600' },
});
