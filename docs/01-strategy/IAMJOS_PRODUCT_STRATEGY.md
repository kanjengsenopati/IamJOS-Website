# IAMJOS PRODUCT STRATEGY
**Phase 1 — Product Discovery & Context Engineering**  
**Status Dokumen:** Draft Strategis (Menunggu Persetujuan Pemilik Produk)  
**Referensi Utama:** `IAMJOS MASTER CONTEXT`

---

## Label Epistemik (Kejelasan Status Informasi)
- **[FAKTA TERVERIFIKASI]:** Informasi yang terkonfirmasi langsung dari Master Context atau inspeksi read-only repositori `website-iamjos`.
- **[ASUMSI KERJA]:** Hipotesis strategis yang masih memerlukan validasi dari repositori engine IamJOS atau pemilik produk.
- **[REKOMENDASI]:** Usulan posisi strategis dan arsitektur produk berdasarkan analisis konsultan.
- **[KEPUTUSAN TERTUNDA]:** Poin yang wajib diputuskan oleh pemilik produk sebelum masuk ke Phase 2.

---

## 1. Pemahaman Produk (Product Understanding)

### 1.1 Apa Itu IamJOS Secara Fundamental
- **[FAKTA TERVERIFIKASI]:** IamJOS adalah platform teknologi penerbitan ilmiah (*scholarly publishing technology platform*) yang dirancang untuk menyediakan infrastruktur pengelolaan dan operasional jurnal akademik.
- **[FAKTA TERVERIFIKASI]:** Di repositori saat ini (`website-iamjos`), hanya tersedia kode website profil/CMS (Laravel 13 + React 18 + Vite). Engine manajemen jurnal IamJOS yang sebenarnya berada pada aplikasi/repositori terpisah yang tidak tersedia di workspace ini.
- **[ASUMSI KERJA]:** IamJOS mencakup fondasi operasional mulai dari manajemen jurnal, alur kerja editorial, pemrosesan naskah, hingga penerbitan isu/publikasi ilmiah.

### 1.2 Kategori Produk & Masalah yang Diselesaikan
- **Kategori Produk:** *Scholarly Publishing Technology / Academic Journal Management Infrastructure*.
- **Masalah Inti yang Dituju [ASUMSI KERJA]:**
  1. Fragmentasi operasional pada pengelola jurnal akademik (proses naskah, review, penerbitan, dan arsip sering terpisah atau manual).
  2. Kebutuhan institusi (universitas, lembaga riset, penerbit akademik) akan infrastruktur jangka panjang yang konsisten, terstruktur, dan andal—bukan sekadar situs web profil atau CMS umum.
  3. Kurangnya kejelasan tata kelola antara peran pengambil keputusan institusional dan operator harian kantor editorial (*editorial office*).

### 1.3 Perbedaan "Engine" vs "Complete Publishing Service"
Penting bagi website profil untuk memisahkan kedua konsep ini agar tidak menimbulkan ekspektasi yang keliru:
- **IamJOS sebagai Engine / Infrastruktur Teknologi [REKOMENDASI]:** Menyediakan perangkat lunak, alur kerja terstruktur, kontrol peran, penyimpanan dokumen, dan integrasi teknis penerbitan ilmiah.
- **Complete Publishing Service (Bukan Fokus Utama IamJOS):** Jasa non-teknis seperti penyediaan *peer reviewer* manusia, *copyediting* bahasa, layanan layout editorial manual, atau jaminan lolos akreditasi/indeksasi tertentu (seperti Scopus/DOAJ/SINTA). Website harus menegaskan bahwa IamJOS adalah **infrastruktur teknologi**, bukan agensi jasa publikasi atau konsultan akreditasi.

### 1.4 Matriks Status Kapabilitas (Kepatuhan Bagian 4 Master Context)
Karena repositori engine IamJOS belum diaudit secara langsung, seluruh kapabilitas berikut diklasifikasikan sementara sebagai **[KEPUTUSAN TERTUNDA — Wajib Diverifikasi]** sebelum dipublikasikan di website:

| Area Kapabilitas | Status Saat Ini (Perlu Konfirmasi) | Catatan Komunikasi Website |
|---|---|---|
| Multi-journal management | *Pending Verification* | Jangan klaim skala multi-tenant tanpa bukti arsitektur engine |
| Editorial workflow management | *Pending Verification* | Jelaskan tahapan alur editorial hanya yang benar-benar ada |
| Manuscript submission & processing | *Pending Verification* | Hindari klaim format/otomasi yang belum tersedia |
| Peer review management | *Pending Verification* | Pastikan jenis review (single/double-blind) sesuai engine |
| Publication & issue management | *Pending Verification* | Tampilkan hanya alur terbit yang terverifikasi |
| Scholarly metadata management | *Pending Verification* | Sebutkan skema metadata standar hanya jika didukung |
| DOI & publication integrations | *Pending Verification* | **Dilarang** menyebut Crossref/integrasi resmi tanpa bukti |
| Academic indexing & discoverability | *Pending Verification* | **Dilarang** mengklaim terindeks atau menjamin indeksasi |
| Publishing automation | *Pending Verification* | Hindari klaim "AI-powered" kecuali modul AI nyata ada & siap |
| Storage & document management | *Pending Verification* | Pisahkan penyimpanan aset CMS vs naskah jurnal |
| Administrative & journal configuration | *Pending Verification* | Pastikan batas konfigurasi per jurnal vs global |

---

## 2. Strategi Posisi Pasar (Market Positioning)

### 2.1 Evaluasi 4 Opsi Positioning
1. **Journal Management System (JMS):**
   - *Kelebihan:* Langsung dipahami oleh operator jurnal.
   - *Kelemahan:* Terlalu sempit dan berisiko dipersepsikan sebagai aplikasi generik atau klon OJS biasa.
2. **Scholarly Publishing Platform:**
   - *Kelebihan:* Lebih luas dari sekadar administrasi jurnal; mencakup publikasi.
   - *Kelemahan:* Bisa terdengar seperti platform penerbit/portal pembaca (seperti ScienceDirect/Springer) jika tidak dijelaskan konteks teknologinya.
3. **Academic Publishing Infrastructure (REKOMENDASI UTAMA):**
   - *Kelebihan:* Paling selaras dengan filosofi Master Context ("technological foundation", "long-term scalability", "institutional credibility"). Membedakan IamJOS dari jasa pembuatan website maupun aplikasi CRUD sederhana, serta relevan bagi pengambil keputusan institusional (rektorat, LPPM, kepala penerbitan).
   - *Catatan:* Tetap perlu kalimat penjelas konkret agar operator harian langsung paham kegunaannya.
4. **Scholarly Communication Technology:**
   - *Kelebihan:* Terdengar sangat akademis dan progresif.
   - *Kelemahan:* Terlalu abstrak untuk visitor dalam 5 detik pertama.

### 2.2 Rekomendasi Positioning Utama **[REKOMENDASI]**
- **Primary Positioning:** **Academic Publishing Infrastructure** *(atau **Scholarly Publishing Infrastructure**)*
- **Supporting Descriptor:** *"Technology infrastructure for managing academic journals, editorial workflows, and scholarly publishing operations."*
- **Alasan Strategis:** Kata *Infrastructure* mengangkat IamJOS ke level fondasi institusional yang serius, tahan lama, dan terstruktur, sementara frasa *academic journals & editorial workflows* memastikan kejelasan fungsi bagi praktisi harian.

### 2.3 Segmen Audiens & Kebutuhan Utama **[ASUMSI KERJA]**
1. **Pengambil Keputusan Institusional (Pimpinan Universitas, LPPM, Direktur Penerbitan, Kepala Lembaga Riset):**
   - *Kebutuhan:* Kredibilitas ilmiah, reliabilitas operasional, tata kelola terpusat, keberlanjutan jangka panjang, dan kejelasan jalur demo/kemitraan.
2. **Pengelola Operasional (Journal Managers, Managing Editors, Editorial Office Staff):**
   - *Kebutuhan:* Kejelasan alur kerja editorial, pengelolaan naskah & peer review, manajemen terbitan, keamanan dokumen, dan kemudahan konfigurasi administratif.
3. **Penyedia Layanan Penerbitan Ilmiah (Scholarly Publishing Service Providers):**
   - *Kebutuhan:* Arsitektur yang dapat diskalakan untuk mengelola lebih dari satu jurnal serta kejelasan batasan integrasi teknis.
