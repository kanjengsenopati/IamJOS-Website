import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

export type AppLang = 'id' | 'en'

const STORAGE_KEY = 'iamjos_lang'

function getInitialLang(): AppLang {
  if (typeof window === 'undefined') return 'id'
  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (saved === 'en' || saved === 'id') return saved
  return 'id'
}

const resources = {
  id: {
    translation: {
      nav: {
        home: 'Beranda',
        about: 'Tentang',
        capabilities: 'Kapabilitas',
        architecture: 'Arsitektur',
        ecosystem: 'Ekosistem',
        blog: 'Blog',
        news: 'Berita',
        events: 'Agenda',
        requestDemo: 'Minta Demo',
        toggleMenu: 'Buka/tutup menu navigasi',
      },
      footer: {
        contactPrefix: 'Kontak:',
        blogLink: 'Blog & Catatan Ilmiah',
        newsLink: 'Pengumuman & Berita',
        eventsLink: 'Agenda Akademik',
        demoLink: 'Ajukan Demonstrasi Produk',
      },
      posts: {
        blogTitle: 'Blog',
        blogSubtitle: 'Artikel, panduan, dan wawasan terbaru seputar penerbitan ilmiah.',
        blogBadge: 'BLOG',
        newsTitle: 'Berita',
        newsSubtitle: 'Pengumuman resmi dan kabar terkini platform.',
        newsBadge: 'BERITA',
        eventTitle: 'Agenda & Event',
        eventSubtitle: 'Daftar kegiatan akademik terbaru maupun arsip acara sebelumnya.',
        eventBadge: 'EVENT',
        readMore: 'Baca selengkapnya.',
        loadError: 'Gagal memuat konten. Silakan coba lagi.',
        empty: 'Belum ada konten yang dipublikasikan.',
        prev: 'Sebelumnya',
        next: 'Berikutnya',
        pageOf: 'Halaman {{current}} dari {{total}}',
        backToList: 'Kembali ke daftar',
        notFoundTitle: 'Konten Tidak Ditemukan',
        notFoundDesc: 'Artikel atau halaman yang Anda cari tidak tersedia atau belum dipublikasikan.',
        backHome: 'Kembali ke Beranda',
        publishedOn: 'Dipublikasikan',
        updatedOn: 'Terakhir diperbarui',
        author: 'Penulis',
        categories: 'Kategori',
        tags: 'Tag',
        eventSchedule: 'Jadwal Kegiatan',
        eventLocation: 'Lokasi',
        categoryArchive: 'Arsip Kategori',
        tagArchive: 'Arsip Tag',
      },
      demo: {
        fullName: 'Nama Lengkap *',
        fullNamePlaceholder: 'Dr. / Prof. / Nama Lengkap',
        institution: 'Institusi / Penerbit *',
        institutionPlaceholder: 'Universitas / Pusat Riset / Penerbit',
        role: 'Peran Utama',
        email: 'Email Institusional *',
        emailPlaceholder: 'nama@institusi.ac.id',
        notes: 'Ruang Lingkup Operasional / Pertanyaan',
        notesPlaceholder: 'Jumlah jurnal, prioritas alur kerja, atau pertanyaan integrasi...',
        submitting: 'Mengirim...',
        submitError: 'Gagal mengirim permintaan demonstrasi. Periksa isian Anda dan coba lagi.',
        thankYouPrefix: 'Terima kasih,',
        thankYouSuffix: 'Permintaan Anda telah tersimpan di sistem kami dan siap ditinjau oleh tim IamJOS.',
        submitAnother: 'Kirim permintaan lainnya',
      },
      common: {
        notFoundDesc: 'Halaman yang Anda cari tidak ditemukan.',
        backHome: 'Kembali ke Beranda',
        loading: 'Memuat...',
      },
    },
  },
  en: {
    translation: {
      nav: {
        home: 'Home',
        about: 'About',
        capabilities: 'Capabilities',
        architecture: 'Architecture',
        ecosystem: 'Ecosystem',
        blog: 'Blog',
        news: 'News',
        events: 'Events',
        requestDemo: 'Request Demo',
        toggleMenu: 'Toggle navigation menu',
      },
      footer: {
        contactPrefix: 'Contact:',
        blogLink: 'Blog & Scholarly Notes',
        newsLink: 'Announcements & News',
        eventsLink: 'Academic Events',
        demoLink: 'Request Product Demonstration',
      },
      posts: {
        blogTitle: 'Blog',
        blogSubtitle: 'Articles, guides, and insights on scholarly publishing.',
        blogBadge: 'BLOG',
        newsTitle: 'News',
        newsSubtitle: 'Official announcements and platform updates.',
        newsBadge: 'NEWS',
        eventTitle: 'Academic Events',
        eventSubtitle: 'Upcoming academic sessions and archived event records.',
        eventBadge: 'EVENT',
        readMore: 'Read full publication details.',
        loadError: 'Failed to load content. Please try again.',
        empty: 'No published content available yet.',
        prev: 'Previous',
        next: 'Next',
        pageOf: 'Page {{current}} of {{total}}',
        backToList: 'Back to listing',
        notFoundTitle: 'Content Not Found',
        notFoundDesc: 'The article or page you requested is unavailable or not yet published.',
        backHome: 'Back to Home',
        publishedOn: 'Published',
        updatedOn: 'Last updated',
        author: 'Author',
        categories: 'Categories',
        tags: 'Tags',
        eventSchedule: 'Event Schedule',
        eventLocation: 'Location',
        categoryArchive: 'Category Archive',
        tagArchive: 'Tag Archive',
      },
      demo: {
        fullName: 'Full Name *',
        fullNamePlaceholder: 'Dr. / Prof. / Full Name',
        institution: 'Institution / Publisher *',
        institutionPlaceholder: 'University / Research Center',
        role: 'Primary Role',
        email: 'Institutional Email *',
        emailPlaceholder: 'name@institution.edu',
        notes: 'Operational Scope / Questions',
        notesPlaceholder: 'Number of journals, workflow priorities, or integration questions...',
        submitting: 'Submitting...',
        submitError: 'Failed to submit demonstration request. Please check your input and try again.',
        thankYouPrefix: 'Thank you,',
        thankYouSuffix: 'Your inquiry has been recorded in our system and is ready for review by the IamJOS team.',
        submitAnother: 'Submit another inquiry',
      },
      common: {
        notFoundDesc: 'The page you are looking for could not be found.',
        backHome: 'Back to Home',
        loading: 'Loading...',
      },
    },
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLang(),
  fallbackLng: 'id',
  interpolation: {
    escapeValue: false,
  },
})

export function setAppLanguage(lang: AppLang) {
  i18n.changeLanguage(lang)
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, lang)
    document.documentElement.lang = lang
  }
}

export function getCurrentLang(language?: string): AppLang {
  return language?.toLowerCase().startsWith('en') ? 'en' : 'id'
}

export function pickLocalized(
  lang: AppLang,
  idVal?: string | null,
  enVal?: string | null,
): string {
  if (lang === 'en') {
    return (enVal && enVal.trim()) || (idVal && idVal.trim()) || ''
  }
  return (idVal && idVal.trim()) || (enVal && enVal.trim()) || ''
}

export default i18n
