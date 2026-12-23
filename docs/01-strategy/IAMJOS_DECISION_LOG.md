# IAMJOS DECISION LOG & CRITICAL CHALLENGE
**Phase 1 — Product Discovery & Context Engineering**  
**Pendekatan:** `/grill-me` (Tantangan Kritis terhadap Asumsi & Strategi)

---

## 1. Ringkasan Epistemik (Fakta vs Asumsi vs Rekomendasi vs Tertunda)

### A. Fakta Terverifikasi (Confirmed Facts)
1. Website profil ini adalah proyek standalone untuk membangun identitas merek, edukasi produk, dan *business development* IamJOS.
2. Repositori `website-iamjos` yang ada saat ini adalah sistem CMS profil/konten berbasis **Laravel 13 + React 18 + Vite + Tailwind CSS** (mengelola Pages, Posts, Media, Menus, FAQs, Homepage Config, RBAC).
3. Engine manajemen jurnal IamJOS yang sebenarnya adalah aplikasi/repositori terpisah yang **tidak ada** di workspace ini, dan tidak boleh dimodifikasi dalam proyek website profil ini.
4. `HomePage.tsx` eksisting masih mengandung elemen *anti-design* (gradient mencolok, emoji, kartu warna-warni) serta klaim *"ribuan researcher"* yang tidak memiliki bukti verifikasi.

### B. Asumsi Kerja (Working Assumptions)
1. Target audiens utama terdiri dari pengambil keputusan institusional (universitas/penerbit/lembaga riset) dan operator harian (journal manager/editorial office).
2. Struktur 9 seksi di Master Context menjadi kerangka awal halaman profil, sebelum diuji pada riset arsitektur informasi Phase 2.
3. Pengunjung website membutuhkan kejelasan jalur kontak/demonstrasi produk sebagai konversi utama.

### C. Rekomendasi Strategis (Recommendations)
1. **Positioning:** Gunakan **Academic Publishing Infrastructure** sebagai positioning utama agar lebih kredibel secara institusional dan terpisah dari citra CMS biasa.
2. **Transparansi Produk:** Tampilkan status kapabilitas secara eksplisit (*Verified / In Development / Planned*) alih-alih mengklaim seluruh 11 modul sudah siap produksi.
3. **Arsitektur Implementasi:** Pertahankan backend/CMS yang sudah ada dan fokuskan perubahan pada layer tampilan publik (`public-site`) agar sederhana, cepat, dan aman.

---

## 2. Tantangan Kritis (`/grill-me` — Task 7)

Berikut adalah kelemahan, ambiguitas, dan risiko strategis yang ditemukan pada Master Context saat ini:

1. **Risiko "Vaporware" pada 11 Kapabilitas Produk (Bagian 4):**
   - Master Context mencantumkan 11 kapabilitas besar (Multi-journal, Peer Review, DOI, Indexing, Automation), namun di repositori ini belum ada satu pun yang terverifikasi. Jika ditampilkan tanpa status aktual, website berisiko merusak kredibilitas ilmiah yang justru ingin dibangun.
2. **Ambiguitas Produk vs Layanan (Product vs Service):**
   - Master Context menyebut target audiens *"Scholarly publishing service providers"* dan *business development*. Perlu ketegasan apakah IamJOS dijual sebagai **lisensi software (SaaS / On-Premise)**, **open-source dengan dukungan komersial**, atau **platform terkelola (managed infrastructure)**. Tanpa kejelasan model akses/lisensi, pengambil keputusan institusi tidak tahu bagaimana cara mengadopsi IamJOS.
3. **Tagline Terlalu Generik:**
   - *"Empowering Scholarly Publishing Through Technology"* aman, tetapi terdengar seperti slogan SaaS umum. Kata *Empowering* kurang mencerminkan karakter *Authoritative* & *Scientific* dibanding kata seperti *Infrastructure* atau *Foundation*.
4. **Ketiadaan Bukti Sosial / Teknis yang Terverifikasi:**
   - Karena angka pelanggan, testimoni, dan sertifikasi tidak boleh dikarang, website perlu mengandalkan **bukti arsitektural** (misal: screenshot antarmuka asli yang terverifikasi, diagram alur editorial nyata, atau dokumentasi spesifikasi teknis). Saat ini aset bukti tersebut belum tersedia.
5. **Ketidaksinkronan Bahasa Target:**
   - Master Context ditulis dalam Bahasa Inggris, sedangkan `HomePage.tsx` dan beberapa konten seed di repositori ditulis dalam Bahasa Indonesia. Belum ada keputusan apakah pasar awal IamJOS adalah **Indonesia (Bahasa Indonesia)**, **Internasional (Bahasa Inggris)**, atau **Bilingual**.
6. **Alur Permintaan Demo (CTA Utama) Belum Terdefinisi Teknisnya:**
   - Tujuan website adalah mendukung permintaan demo/kontak, tetapi di backend CMS saat ini belum ada modul/endpoint khusus formulir *Request Demo* atau integrasi kontak institusional.

---

## 3. Keputusan Tertunda (Pending Decisions — Wajib Disetujui Sebelum Phase 2)

| ID | Pertanyaan / Keputusan Kritis | Opsi Keputusan | Status |
|---|---|---|---|
| **DEC-01** | **Status Aktual 11 Kapabilitas Engine IamJOS:** Mana dari 11 kapabilitas pada Bagian 4 yang sudah *Verified & Available*, *Available with Limitations*, *In Development*, *Planned*, atau *Not Supported*? | Pemilik produk mengisi klasifikasi aktual | **Pending** |
| **DEC-02** | **Model Penawaran / Adopsi Produk:** Bagaimana institusi mengadopsi IamJOS? (Managed SaaS, On-Premise/Self-Hosted Institution, atau Custom Enterprise Deployment?) | Tentukan model utama yang dikomunikasikan | **Pending** |
| **DEC-03** | **Bahasa Resmi Website Profil:** Bahasa Inggris penuh, Bahasa Indonesia penuh, atau Bilingual (EN/ID)? | Pilih 1 bahasa utama (atau bilingual) | **Pending** |
| **DEC-04** | **Tagline Final:** Tetap pakai *"Empowering Scholarly Publishing Through Technology."* atau ganti ke opsi yang lebih spesifik (*"Structured Infrastructure for Scholarly Publishing."*)? | Pilih tagline final | **Pending** |
| **DEC-05** | **Mekanisme Request Demo / Kontak:** Menggunakan formulir di website (disimpan ke DB/email) atau tautan kontak langsung (email resmi / kalender / WhatsApp institusional)? | Tentukan alur kontak resmi | **Pending** |
| **DEC-06** | **Aset Bukti Visual:** Apakah tersedia screenshot asli engine IamJOS untuk ditampilkan sebagai bukti visual, atau hanya menggunakan diagram arsitektur & tipografi editorial? | Konfirmasi ketersediaan aset asli | **Pending** |
