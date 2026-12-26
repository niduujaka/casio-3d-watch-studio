# HOROLOGY ATLAS — Top 40 Casio 3D Studio & Admin CRUD

Interactive **3D Casio Watch Showcase & Admin CRUD CMS** built with **Vite + Three.js + GSAP + Blender 5.2 GLB**, supporting **Supabase Cloud (PostgreSQL + Storage + Admin Auth)** for free online deployment on **Vercel**, with automatic **Local SQLite (`node:sqlite`)** fallback for offline/local development.

## Fitur Utama
- **40 Model 3D Jam Casio Dedicated 1:1** (`public/models/casio/*.glb`) lengkap dengan **Exploded View 14-Lapisan**, tombol/pusher 3D yang bisa diklik, jam/LCD berjalan real-time, & strap 2-potong berlubang tembus.
- **Full Admin CRUD**: Tambah jam baru, Edit harga/stok/spesifikasi, Duplikat, Hapus, & Reset ke 40 katalog resmi.
- **Live 3D Color Customizer & Upload `.glb` / Thumbnail**: Clone base model 3D yang ada lalu ubah warna Case/Dial/Strap/Aksen secara live, atau upload file `.glb` baru langsung dari browser.
- **Role-Based Auth (Supabase)**: Pengunjung publik hanya bisa melihat & berinteraksi dengan 3D (read-only); Admin login untuk membuka tombol CRUD.

---

## Menjalankan di Lokal (Mode SQLite)
```bash
npm install
npm run server   # Terminal 1: API CRUD SQLite di http://127.0.0.1:3001
npm run dev      # Terminal 2: Website 3D di http://localhost:5173
```

---

## Deploy Full Online Gratis (Vercel + Supabase)

### 1. Setup Supabase (Gratis)
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor → New Query**, paste isi file [`supabase/schema.sql`](supabase/schema.sql), lalu klik **Run** (otomatis membuat tabel `watches`, RLS policies, dan Storage bucket `watch-assets`).
3. Buka **Authentication → Users → Add User** lalu buat akun Admin (email & password kamu).
4. Ambil **Project URL** dan **anon public key** di **Project Settings → API**.

### 2. Deploy ke Vercel (Gratis)
1. Import repository GitHub ini di [vercel.com/new](https://vercel.com/new).
2. Tambahkan Environment Variables di Vercel:
   - `VITE_SUPABASE_URL` = Project URL Supabase kamu
   - `VITE_SUPABASE_ANON_KEY` = anon public key Supabase kamu
3. Klik **Deploy**.
4. Setelah online, buka website → klik **Admin Login** di kanan atas → login dengan akun Admin Supabase → klik **Reset** 1x di panel kiri untuk mengisi 40 katalog resmi ke PostgreSQL Supabase!
