# Warung Digital — Aplikasi Kasir & Katalog Produk

![React Native](https://img.shields.io/badge/React_Native-20232A?style=flat&logo=react&logoColor=61DAFB)
![Expo](https://img.shields.io/badge/Expo-000020?style=flat&logo=expo&logoColor=white)
![AsyncStorage](https://img.shields.io/badge/AsyncStorage-Local_Persistence-00b894)

> **Warung Digital** merupakan aplikasi mobile berbasis React Native dan Expo yang membantu pemilik UMKM mengelola katalog produk, keranjang belanja, serta riwayat transaksi secara sederhana. Seluruh data disimpan secara lokal menggunakan AsyncStorage sehingga aplikasi tetap dapat digunakan tanpa koneksi internet maupun server backend.

---

## 📸 Screenshots

| Login | Home Screen | Feature Screen |
|:---:|:---:|:---:|
| ![Login](login.png) | ![Home](home.png) | ![Feature](Feature.png) |

---

## ✨ Fitur Utama

- [x] Login pengguna dengan validasi sederhana
- [x] Katalog produk menggunakan FlatList
- [x] Detail produk lengkap beserta gambar
- [x] Keranjang belanja dengan perhitungan total otomatis
- [x] Riwayat transaksi tersimpan permanen menggunakan AsyncStorage
- [x] Profil pengguna
- [x] Bottom Tab Navigation
- [x] Stack Navigation untuk halaman detail
- [x] Loading Spinner dan Empty State
- [x] Penyimpanan data lokal tanpa database online

---

## 🛠️ Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Framework | React Native + Expo SDK 54 |
| Navigation | React Navigation (Native Stack + Bottom Tabs) |
| Storage | @react-native-async-storage/async-storage |
| UI | React Native Components |
| Icons | Emoji Tab Icons |
| Build | Expo |

---

## 📂 Struktur Project

```text
src
├── components
│   ├── EmptyState.js
│   ├── ItemCard.js
│   └── LoadingSpinner.js
├── constants
│   └── colors.js
├── navigation
│   └── AppNavigator.js
├── screens
│   ├── LoginScreen.js
│   ├── KatalogScreen.js
│   ├── ProductDetailScreen.js
│   ├── KeranjangScreen.js
│   ├── RiwayatScreen.js
│   └── ProfilScreen.js
└── services
    └── storage.js
```

---

## 🚀 Cara Menjalankan

```bash
git clone <repository-url>
cd WarungDigital-UAS
npm install
npx expo start
```

Kemudian:

- Tekan **a** untuk Android Emulator
- Tekan **w** untuk Web
- Atau scan QR Code menggunakan **Expo Go**

---

## 📦 Build APK

```bash
eas build -p android
```

---

## 🌐 Expo Snack

Import project ke:

https://snack.expo.dev/@mikaelll/warungdigital
---

## 👤 Developer

**Mikael Putra Manullang**  
Universitas Prima Indonesia  
Program Studi Sistem Informasi  
Mata Kuliah Pemrograman Mobile

---

## 📄 Lisensi

Project ini dibuat untuk memenuhi tugas mata kuliah **Pemrograman Mobile** di Universitas Prima Indonesia.