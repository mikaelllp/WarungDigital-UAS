import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Modal,
  TextInput, Image, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import colors from '../constants/colors';
import ItemCard from '../components/ItemCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { loadProducts, addProduct, deleteProduct, loadCart, saveCart } from '../services/storage';

export default function KatalogScreen({ navigation }) {
  // Minimal 3 state berbeda
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newImage, setNewImage] = useState(null);
  const [formError, setFormError] = useState('');

  // useEffect + dependency array: load on mount
  useEffect(() => {
    fetchProducts();
  }, []);

  // Refresh setiap kali screen difokuskan (misal setelah balik dari detail)
  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [])
  );

  async function fetchProducts() {
    setLoading(true);
    const data = await loadProducts();
    setProducts(data);
    setLoading(false);
  }

  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Izin ditolak', 'Aplikasi butuh izin akses galeri untuk memilih foto produk.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.6,
      allowsEditing: true,
    });
    if (!result.canceled) {
      setNewImage(result.assets[0].uri);
    }
  }

  function validateForm() {
    if (!newName.trim()) return 'Nama produk wajib diisi';
    if (!newPrice || isNaN(Number(newPrice)) || Number(newPrice) <= 0) return 'Harga harus angka lebih dari 0';
    if (!newStock || isNaN(Number(newStock)) || Number(newStock) < 0) return 'Stok harus angka valid';
    return '';
  }

  async function handleAddProduct() {
    const err = validateForm();
    setFormError(err);
    if (err) return;

    const product = {
      id: 'p' + Date.now(),
      name: newName.trim(),
      price: Number(newPrice),
      stock: Number(newStock),
      image: newImage,
    };
    const updated = await addProduct(product);
    setProducts(updated);
    resetForm();
    setModalVisible(false);
  }

  function resetForm() {
    setNewName('');
    setNewPrice('');
    setNewStock('');
    setNewImage(null);
    setFormError('');
  }

  function handleDelete(id) {
    Alert.alert('Hapus produk', 'Yakin hapus produk ini dari katalog?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive', onPress: async () => {
          const updated = await deleteProduct(id);
          setProducts(updated);
        },
      },
    ]);
  }

  async function handleAddToCart(product) {
    const cart = await loadCart();
    const existing = cart.find((c) => c.productId === product.id);
    let updatedCart;
    if (existing) {
      updatedCart = cart.map((c) =>
        c.productId === product.id ? { ...c, qty: c.qty + 1 } : c
      );
    } else {
      updatedCart = [...cart, { productId: product.id, qty: 1 }];
    }
    await saveCart(updatedCart);
    Alert.alert('Ditambahkan', `${product.name} masuk ke keranjang.`);
  }

  // Conditional rendering: loading state
  if (loading) {
    return <SafeAreaView style={styles.container} edges={['top']}><LoadingSpinner label="Memuat katalog..." /></SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Katalog Produk</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Text style={styles.addBtnText}>+ Produk</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ItemCard
            product={item}
            onPress={() => navigation.navigate('ProductDetail', { product: item })}
            onAddToCart={() => handleAddToCart(item)}
            onDelete={() => handleDelete(item.id)}
          />
        )}
        // Conditional rendering: empty state
        ListEmptyComponent={
          <EmptyState icon="🛍️" title="Katalog masih kosong" subtitle="Tambahkan produk pertama warungmu" />
        }
        contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Tambah Produk</Text>

            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
              {newImage ? (
                <Image source={{ uri: newImage }} style={styles.previewImage} />
              ) : (
                <Text style={{ color: colors.textLight }}>📷 Pilih Foto Produk</Text>
              )}
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Nama produk"
              value={newName}
              onChangeText={setNewName}
            />
            <TextInput
              style={styles.input}
              placeholder="Harga (Rp)"
              value={newPrice}
              onChangeText={setNewPrice}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Stok"
              value={newStock}
              onChangeText={setNewStock}
              keyboardType="numeric"
            />

            {!!formError && <Text style={styles.error}>{formError}</Text>}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.border }]}
                onPress={() => { resetForm(); setModalVisible(false); }}
              >
                <Text style={{ color: colors.text, fontWeight: '600' }}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddProduct}
              >
                <Text style={{ color: colors.white, fontWeight: '700' }}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4,
  },
  title: { fontSize: 22, fontWeight: '800', color: colors.text },
  addBtn: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  addBtnText: { color: colors.white, fontWeight: '700', fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: colors.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 22 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 14 },
  imagePicker: {
    height: 100, borderRadius: 12, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', marginBottom: 14, overflow: 'hidden',
  },
  previewImage: { width: '100%', height: '100%' },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, marginBottom: 10, backgroundColor: '#FFFDFB',
  },
  error: { color: colors.danger, fontSize: 13, marginBottom: 8 },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  modalBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
});
