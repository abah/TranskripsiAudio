# Transkripsi Audio Live

Aplikasi web untuk transkripsi audio secara real-time menggunakan **Whisper AI** (OpenAI). Mendukung Bahasa Indonesia dan Inggris dengan akurasi tinggi.

## Fitur

- 🎤 Transkripsi audio secara real-time menggunakan Whisper AI
- 🇮🇩 Dukungan Bahasa Indonesia dengan akurasi tinggi
- 🇺🇸 Dukungan Bahasa Inggris
- 💾 Simpan transkripsi ke file teks
- 📋 Salin transkripsi ke clipboard
- 🎨 UI modern dengan Tailwind CSS
- 🆓 100% Gratis - Tidak perlu API key
- 🔒 Privasi - Semua proses dilakukan di browser (client-side)

## Persyaratan

- Browser modern (Chrome, Edge, Firefox, Safari terbaru)
- Mikrofon yang terhubung ke komputer
- Akses mikrofon diizinkan untuk browser
- Koneksi internet (untuk download model pertama kali, ~150MB)
- RAM minimal 2GB (untuk menjalankan model Whisper)

## Instalasi

1. Install dependencies:
```bash
npm install
```

2. Jalankan development server:
```bash
npm run dev
```

3. Buka browser dan akses URL yang ditampilkan (biasanya http://localhost:5173)

## Penggunaan

1. **Tunggu model dimuat** - Pada penggunaan pertama, model Whisper akan diunduh (~150MB). Ini hanya terjadi sekali dan akan di-cache di browser Anda.
2. Pilih bahasa yang ingin digunakan (Bahasa Indonesia atau Inggris)
3. Klik tombol "Mulai Transkripsi"
4. Berikan izin akses mikrofon jika diminta
5. Mulai berbicara - transkripsi akan muncul setiap 3 detik
6. Gunakan tombol "Hentikan Transkripsi" untuk berhenti
7. Gunakan tombol "Salin" untuk menyalin teks ke clipboard
8. Gunakan tombol "Simpan" untuk menyimpan transkripsi ke file
9. Gunakan tombol "Hapus" untuk menghapus semua transkripsi

## Build untuk Production

```bash
npm run build
```

File hasil build akan ada di folder `dist`.

## Teknologi yang Digunakan

- **Whisper AI** (OpenAI) - Model transkripsi dengan akurasi tinggi
- **@xenova/transformers** - Implementasi Whisper di browser menggunakan WebAssembly
- **React** + **TypeScript** - Framework frontend
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## Catatan

- Model Whisper akan diunduh pada penggunaan pertama (~150MB untuk model "small")
- Model akan di-cache di browser Anda, jadi tidak perlu mengunduh lagi
- Transkripsi dilakukan setiap 3 detik untuk memberikan hasil real-time
- Akurasi sangat baik untuk bahasa Indonesia dan Inggris
- Semua proses dilakukan di browser Anda, tidak ada data yang dikirim ke server
- Untuk hasil terbaik, gunakan lingkungan yang tenang dan mikrofon berkualitas baik

## Mengapa Whisper AI?

Whisper AI dari OpenAI adalah model transkripsi state-of-the-art yang:
- Mendukung 99+ bahasa termasuk Bahasa Indonesia
- Memiliki akurasi sangat tinggi
- Dapat menangani berbagai aksen dan kondisi audio
- Open source dan gratis
- Bisa dijalankan di browser tanpa API key

Berbeda dengan Web Speech API yang memiliki keterbatasan akurasi, Whisper AI memberikan hasil transkripsi yang jauh lebih akurat.

