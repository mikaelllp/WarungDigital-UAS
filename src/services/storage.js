import AsyncStorage from '@react-native-async-storage/async-storage';

// ---- Storage keys ----
export const KEYS = {
  SESSION: '@warung_session',       // logged-in owner info
  PRODUCTS: '@warung_products',     // katalog produk
  CART: '@warung_cart',             // keranjang aktif
  TRANSACTIONS: '@warung_transactions', // riwayat transaksi
};

// ---- Generic wrapper ----
export async function save(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error('storage.save error', key, e);
    return false;
  }
}

export async function load(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw != null ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.error('storage.load error', key, e);
    return fallback;
  }
}

export async function remove(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (e) {
    console.error('storage.remove error', key, e);
    return false;
  }
}

// ---- Session (auth) ----
export const saveSession = (user) => save(KEYS.SESSION, user);
export const loadSession = () => load(KEYS.SESSION, null);
export const clearSession = () => remove(KEYS.SESSION);

// ---- Products (katalog) ----
const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'Indomie Goreng', price: 3500, stock: 40, image: null },
  { id: 'p2', name: 'Aqua Botol 600ml', price: 4000, stock: 25, image: null },
  { id: 'p3', name: 'Teh Pucuk Harum', price: 5000, stock: 18, image: null },
  { id: 'p4', name: 'Rokok Sampoerna Mild', price: 28000, stock: 10, image: null },
  { id: 'p5', name: 'Gula Pasir 1kg', price: 15000, stock: 12, image: null },
];

export async function loadProducts() {
  const existing = await load(KEYS.PRODUCTS, null);
  if (existing) return existing;
  await save(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
  return DEFAULT_PRODUCTS;
}

export async function saveProducts(products) {
  return save(KEYS.PRODUCTS, products);
}

export async function addProduct(product) {
  const products = await loadProducts();
  const updated = [...products, product];
  await saveProducts(updated);
  return updated;
}

export async function deleteProduct(id) {
  const products = await loadProducts();
  const updated = products.filter((p) => p.id !== id);
  await saveProducts(updated);
  return updated;
}

// ---- Cart (keranjang) ----
export const loadCart = () => load(KEYS.CART, []);
export const saveCart = (cart) => save(KEYS.CART, cart);
export const clearCart = () => remove(KEYS.CART);

// ---- Transactions (riwayat) ----
export const loadTransactions = () => load(KEYS.TRANSACTIONS, []);

export async function addTransaction(transaction) {
  const list = await loadTransactions();
  const updated = [transaction, ...list];
  await save(KEYS.TRANSACTIONS, updated);
  return updated;
}
