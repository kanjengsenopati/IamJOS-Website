# IAMJOS DESIGN SYSTEM & INFORMATION ARCHITECTURE
**Phase 2 — Design (`docs/02-design/`)**  
**Tema Utama:** *Scientific Minimalism × Modern Editorial Design*  
**Referensi:** `docs/00-context/IAMJOS_MASTER_CONTEXT.md`

---

## 1. Information Architecture (Sitemap Halaman Publik)
1. `/` — **Product Profile Home** (9 Seksi Terstruktur: Hero, About, Challenges, Capabilities, Architecture, Ecosystem, Why IamJOS, Request Demo/Contact, Footer)
2. `/blog` — **Scholarly Notes & Articles** (terhubung ke CMS `GET /api/public/posts?type=blog`)
3. `/news` — **Announcements & News** (terhubung ke CMS `GET /api/public/posts?type=news`)
4. `/events` — **Academic Events & Workshops** (terhubung ke CMS `GET /api/public/posts?type=event`)
5. `/page/:slug` — **Static Institutional Pages** (terhubung ke CMS `GET /api/public/pages/:slug`)

---

## 2. Design Tokens (Color & Typography)

### A. Color Palette
| Token | Hex | Peran Visual |
|---|---|---|
| `brand-navy` | `#101D35` | Teks utama, otoritas institusional, footer/accent blok gelap |
| `brand-offwhite` | `#F6F7F5` | Latar utama halaman (*generous whitespace*) |
| `brand-grey` | `#A7B5C4` | Garis pemisah (*fine-line separators*), metadata, border halus |
| `brand-blue` | `#3C7892` | Research Blue — aksen interaktif, tautan, indikator status |
| `brand-gold` | `#B49A68` | Muted Gold — aksen editorial terbatas & label klasifikasi |

### B. Typography Pairing
- **Editorial Serif (Headlines & Statements):** `'Newsreader', Georgia, serif` — memberikan wibawa publikasi ilmiah internasional.
- **Modern Sans-Serif (UI, Body, Metadata):** `'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif` — keterbacaan tinggi, presisi angka (`tabular-nums`), dan konsisten dengan sistem CMS.

---

## 3. Layout & Anti-Design Guardrails
- **Grid:** Swiss Editorial Grid (`max-w-7xl mx-auto px-5`), garis pemisah tipis (`border-[#A7B5C4]/35`), jarak antar seksi lega (`py-20` s/d `py-24`).
- **Dilarang:** Gradient mencolok, glassmorphism berlebihan, kartu warna-warni, emoji pada heading/kartu, ilustrasi kartun, atau klaim statistik/angka pengguna fiktif.
- **Aksesibilitas:** Kontras minimal 4.5:1 (`#101D35` di atas `#F6F7F5` memiliki rasio kontras tinggi), navigasi keyboard jelas, dan struktur semantik HTML (`<header>`, `<main>`, `<section>`, `<footer>`).
