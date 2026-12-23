# IAMJOS TECHNICAL ARCHITECTURE (PRODUCT PROFILE WEBSITE)
**Phase 3 — Architecture (`docs/03-architecture/`)**  
**Prinsip Batas Teknis (Master Context Bagian 12):** *Standalone Product Profile Website — Tidak memodifikasi engine jurnal, database, autentikasi, atau logika bisnis backend.*

---

## 1. Keputusan Stack
- **Frontend:** Tetap menggunakan **React 18 + TypeScript + Vite + Tailwind CSS 3.4** yang sudah berjalan di `frontend/`.
- **Backend CMS (Read-Only Integration):** Tetap memanfaatkan endpoint publik Laravel yang sudah tersedia (`/api/public/homepage`, `/api/public/posts`, `/api/public/pages/:slug`, `/api/public/menus/:position`, `/api/public/faqs`) tanpa mengubah skema database atau controller.
- **Tanpa Dependensi Baru:** Tidak menambah library UI/animasi eksternal; cukup menggunakan `lucide-react`, `react-router-dom`, dan `@tanstack/react-query` yang sudah terpasang.

---

## 2. Ruang Lingkup Perubahan Kode (Frontend Public Layer Only)
| File Target | Tujuan Perubahan |
|---|---|
| `frontend/index.html` | Menambahkan Google Font `Newsreader` (Editorial Serif) mendampingi `Plus Jakarta Sans`, serta memperbarui `<title>` ke `IamJOS — Scholarly Publishing Infrastructure`. |
| `frontend/tailwind.config.js` | Menambahkan token warna `iamjos` (`navy`, `offwhite`, `grey`, `blue`, `gold`) dan `fontFamily.serif`. |
| `frontend/src/layouts/PublicLayout.tsx` | Menggunakan latar `#F6F7F5` dan teks dasar `#101D35`. |
| `frontend/src/shared/components/layout/PublicHeader.tsx` | Navigasi editorial minimalis, kontras tinggi, tanpa elemen dekoratif berlebihan. |
| `frontend/src/shared/components/layout/PublicFooter.tsx` | Footer terstruktur dengan identitas IamJOS, sitemap, dan klasifikasi transparansi. |
| `frontend/src/features/posts/components/HomePage.tsx` | Implementasi 9 seksi *IamJOS Product Profile* sesuai Master Context (menggantikan layout startup lama). |
