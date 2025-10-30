# Instruksi Deploy ke Firebase Hosting

## Langkah-langkah:

1. **Login ke Firebase** (jika belum login):
```bash
firebase login
```

2. **Pastikan project sudah ada di Firebase Console**:
   - Buka https://console.firebase.google.com
   - Pastikan project "transkripaudio" sudah ada
   - Jika belum, buat project baru dengan nama "transkripaudio"

3. **Deploy aplikasi**:
```bash
firebase deploy --only hosting --project transkripaudio
```

## File yang sudah disiapkan:

- ✅ `firebase.json` - Konfigurasi hosting (sudah diset ke folder `dist`)
- ✅ `.firebaserc` - Project ID sudah diset ke "transkripaudio"
- ✅ Build sudah berhasil di folder `dist`

## Setelah deploy:

Aplikasi akan tersedia di:
- `https://transkripaudio.web.app`
- `https://transkripaudio.firebaseapp.com`

## Catatan:

- Pastikan project "transkripaudio" sudah dibuat di Firebase Console terlebih dahulu
- Jika project belum ada, buat di https://console.firebase.google.com
- Setelah login, jalankan command deploy di atas

