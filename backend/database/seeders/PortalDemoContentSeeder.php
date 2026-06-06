<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\{User, Category, Tag, Post, Page, Menu, MenuItem, HomepageConfig, Setting, Faq};
use Illuminate\Support\Str;

class PortalDemoContentSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@cms.local')->first();

        // === CATEGORIES ===
        $categories = [
            ['name' => 'Berita Utama', 'slug' => 'berita-utama'],
            ['name' => 'Politik', 'slug' => 'politik'],
            ['name' => 'Ekonomi', 'slug' => 'ekonomi'],
            ['name' => 'Olahraga', 'slug' => 'olahraga'],
            ['name' => 'Teknologi', 'slug' => 'teknologi'],
            ['name' => 'Kesehatan', 'slug' => 'kesehatan'],
            ['name' => 'Agenda', 'slug' => 'agenda'],
        ];

        foreach ($categories as $cat) {
            Category::create([
                'name' => $cat['name'],
                'slug' => $cat['slug'],
                'created_by' => $admin->id,
            ]);
        }

        // === TAGS ===
        $tags = ['breaking-news', 'trending', 'urgent', 'update', 'announcement', 'event'];
        foreach ($tags as $tag) {
            Tag::create([
                'name' => ucfirst(str_replace('-', ' ', $tag)),
                'slug' => $tag,
                'created_by' => $admin->id,
            ]);
        }

        echo "✅ Categories and Tags created\n";
    }
}
        // === BERITA / NEWS POSTS ===
        $berita = Category::where('slug', 'berita-utama')->first();
        $politik = Category::where('slug', 'politik')->first();
        $ekonomi = Category::where('slug', 'ekonomi')->first();
        $olahraga = Category::where('slug', 'olahraga')->first();
        $teknologi = Category::where('slug', 'teknologi')->first();

        $newsPosts = [
            [
                'title' => 'Pemerintah Luncurkan Program Digitalisasi UMKM Nasional',
                'content' => '<p>Jakarta - Pemerintah Indonesia secara resmi meluncurkan program digitalisasi UMKM nasional yang bertujuan untuk meningkatkan daya saing ekonomi digital...</p><p>Program ini akan memberikan bantuan pelatihan dan akses teknologi kepada lebih dari 100.000 UMKM di seluruh Indonesia...</p>',
                'category_id' => $ekonomi->id,
                'type' => 'post',
            ],
            [
                'title' => 'Indonesia Raih Prestasi Gemilang di Kompetisi Teknologi Internasional',
                'content' => '<p>Tim mahasiswa dari berbagai universitas Indonesia berhasil meraih juara pertama dalam kompetisi teknologi internasional yang diselenggarakan di Singapura...</p>',
                'category_id' => $teknologi->id,
                'type' => 'post',
            ],
            [
                'title' => 'Peluncuran Vaksin COVID-19 Varian Terbaru Mulai Bulan Depan',
                'content' => '<p>Kementerian Kesehatan mengumumkan akan memulai distribusi vaksin COVID-19 varian terbaru mulai bulan depan untuk mengantisipasi gelombang baru...</p>',
                'category_id' => Category::where('slug', 'kesehatan')->first()->id,
                'type' => 'post',
            ],
            [
                'title' => 'Timnas Indonesia Lolos ke Semifinal Piala Asia',
                'content' => '<p>Timnas Indonesia berhasil mengalahkan Thailand dengan skor 2-1 dan melaju ke semifinal Piala Asia untuk pertama kalinya dalam sejarah...</p>',
                'category_id' => $olahraga->id,
                'type' => 'post',
            ],
            [
                'title' => 'Kebijakan Baru Pajak Digital Mulai Berlaku Januari 2027',
                'content' => '<p>Pemerintah akan menerapkan kebijakan pajak digital baru yang akan berlaku mulai Januari 2027 untuk perusahaan teknologi asing...</p>',
                'category_id' => $politik->id,
                'type' => 'post',
            ],
        ];

        foreach ($newsPosts as $index => $newsData) {
            $post = Post::create([
                'title' => $newsData['title'],
                'slug' => Str::slug($newsData['title']),
                'content' => $newsData['content'],
                'excerpt' => Str::limit(strip_tags($newsData['content']), 150),
                'type' => $newsData['type'],
                'status' => 'published',
                'published_at' => now()->subDays($index),
                'created_by' => $admin->id,
            ]);

            $post->categories()->attach($newsData['category_id']);
        }

        echo "✅ News Posts created\n";
        // === AGENDA/EVENTS ===
        $agendaCategory = Category::where('slug', 'agenda')->first();
        $agendaPosts = [
            [
                'title' => 'Rapat Koordinasi Pembangunan Infrastruktur 2027',
                'content' => '<p><strong>Tanggal:</strong> 15 Januari 2027<br><strong>Waktu:</strong> 09:00 - 16:00 WIB<br><strong>Tempat:</strong> Gedung DPR RI</p><p>Rapat koordinasi membahas rencana pembangunan infrastruktur nasional tahun 2027...</p>',
                'excerpt' => 'Rapat koordinasi pembangunan infrastruktur tahun 2027 di Gedung DPR RI',
            ],
            [
                'title' => 'Seminar Nasional Ekonomi Digital Indonesia',
                'content' => '<p><strong>Tanggal:</strong> 22 Januari 2027<br><strong>Waktu:</strong> 08:00 - 17:00 WIB<br><strong>Tempat:</strong> Jakarta Convention Center</p><p>Seminar yang menghadirkan para ahli ekonomi digital untuk membahas strategi pengembangan...</p>',
                'excerpt' => 'Seminar nasional ekonomi digital di Jakarta Convention Center',
            ],
            [
                'title' => 'Workshop Digital Marketing untuk UMKM',
                'content' => '<p><strong>Tanggal:</strong> 28 Januari 2027<br><strong>Waktu:</strong> 13:00 - 17:00 WIB<br><strong>Tempat:</strong> Online (Zoom)</p><p>Workshop gratis untuk para pelaku UMKM tentang strategi pemasaran digital...</p>',
                'excerpt' => 'Workshop digital marketing gratis untuk UMKM secara online',
            ],
        ];

        foreach ($agendaPosts as $index => $agendaData) {
            $post = Post::create([
                'title' => $agendaData['title'],
                'slug' => Str::slug($agendaData['title']),
                'content' => $agendaData['content'],
                'excerpt' => $agendaData['excerpt'],
                'type' => 'post',
                'status' => 'published',
                'published_at' => now()->addDays($index + 10),
                'created_by' => $admin->id,
            ]);

            $post->categories()->attach($agendaCategory->id);
        }

        echo "✅ Agenda Posts created\n";
        // === PAGES ===
        $pages = [
            [
                'title' => 'Tentang Kami',
                'content' => '<h2>Tentang Portal Berita Indonesia</h2><p>Portal Berita Indonesia adalah platform informasi terpercaya yang menyajikan berita terkini, akurat, dan berimbang untuk masyarakat Indonesia...</p><p>Kami berkomitmen untuk memberikan informasi berkualitas tinggi dengan standar jurnalisme profesional.</p>',
                'slug' => 'tentang-kami',
            ],
            [
                'title' => 'Kontak',
                'content' => '<h2>Hubungi Kami</h2><p><strong>Alamat:</strong><br>Jl. Sudirman No. 123<br>Jakarta Pusat, 10250</p><p><strong>Email:</strong><br>redaksi@portalberita.id<br>iklan@portalberita.id</p><p><strong>Telepon:</strong><br>(021) 123-4567</p>',
                'slug' => 'kontak',
            ],
            [
                'title' => 'Kebijakan Privasi',
                'content' => '<h2>Kebijakan Privasi</h2><p>Portal Berita Indonesia menghormati privasi pengunjung dan berkomitmen untuk melindungi informasi pribadi Anda...</p>',
                'slug' => 'kebijakan-privasi',
            ],
        ];

        foreach ($pages as $pageData) {
            Page::create([
                'title' => $pageData['title'],
                'slug' => $pageData['slug'],
                'content' => $pageData['content'],
                'status' => 'published',
                'published_at' => now(),
                'created_by' => $admin->id,
            ]);
        }

        echo "✅ Pages created\n";