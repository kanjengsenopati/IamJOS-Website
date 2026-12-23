<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Faq;
use App\Models\HomepageConfig;
use App\Models\Menu;
use App\Models\MenuItem;
use App\Models\Page;
use App\Models\Post;
use App\Models\Setting;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class IamjosContentSeeder extends Seeder
{
    /**
     * Default bilingual sections_config structure for IamJOS Frontpage.
     *
     * @return array<string, mixed>
     */
    public static function defaultSectionsConfig(): array
    {
        return [
            'visibility' => [
                'hero'         => true,
                'promo'        => true,
                'agenda'       => true,
                'about'        => true,
                'challenges'   => true,
                'capabilities' => true,
                'architecture' => true,
                'ecosystem'    => true,
                'why'          => true,
                'publications' => true,
                'faq'          => true,
                'demo'         => true,
            ],
            'layout' => [
                'frontpage_news_layout' => 'editorial_magazine',
                'listing_news_layout'   => 'horizontal_list',
            ],
            'id' => [
                'hero' => [
                    'eyebrow'             => 'Infrastruktur Penerbitan Ilmiah',
                    'title'               => 'Infrastruktur Terstruktur untuk Penerbitan Ilmiah.',
                    'subtitle'            => 'Fondasi teknologi modern yang dirancang untuk mendukung manajemen jurnal akademik, alur kerja editorial terstruktur, dan operasional penerbitan institusional.',
                    'cta_label'           => 'Jelajahi Kapabilitas Platform',
                    'cta_url'             => '#capabilities',
                    'secondary_cta_label' => 'Minta Demonstrasi',
                    'secondary_cta_url'   => '#demonstration',
                    'focus_panel_title'   => 'Fokus Institusional',
                    'focus_panel_badge'   => 'SPEC v1',
                    'focus_items'         => [
                        ['label' => 'Kategori', 'value' => 'Infrastruktur Jurnal Akademik'],
                        ['label' => 'Pengguna Utama', 'value' => 'Universitas & Kantor Editorial'],
                        ['label' => 'Standar Desain', 'value' => 'Transparansi Berbasis Bukti'],
                    ],
                ],
                'about' => [
                    'eyebrow'    => '01 / Tentang IamJOS',
                    'title'      => 'Dibangun sebagai Infrastruktur, Bukan Sekadar Situs Web Generik.',
                    'paragraphs' => [
                        'IamJOS dirancang sebagai fondasi teknologi untuk operasional penerbitan ilmiah—bukan templat situs web generik atau layanan konten sementara. Tujuannya adalah memberi universitas, lembaga riset, dan penerbit akademik lingkungan yang disiplin untuk mengelola jurnal, proses editorial, dan komunikasi ilmiah.',
                        'Dengan memisahkan tata kelola editorial dari tampilan web biasa, IamJOS memprioritaskan keandalan operasional, batasan peran yang tegas, serta pelaporan kapabilitas yang transparan dibandingkan sekadar dekorasi pemasaran.',
                    ],
                ],
                'challenges' => [
                    'eyebrow' => '02 / Tantangan Penerbitan',
                    'title'   => 'Tantangan Struktural dalam Operasional Jurnal Akademik.',
                    'items'   => [
                        [
                            'num'   => '01',
                            'title' => 'Operasional Editorial Terfragmentasi',
                            'body'  => 'Pengiriman naskah, korespondensi penelaah, dan produksi edisi sering kali bergantung pada lembar kerja dan utas surel yang terpisah-pisah.',
                        ],
                        [
                            'num'   => '02',
                            'title' => 'Tata Kelola Institusional Kurang Tegas',
                            'body'  => 'Institusi akademik memerlukan batas wewenang eksplisit antara pengambil kebijakan, editor pengelola, dan operator harian jurnal.',
                        ],
                        [
                            'num'   => '03',
                            'title' => 'Inkonsistensi Metadata & Pengarsipan',
                            'body'  => 'Tanpa skema terstruktur dan disiplin dokumen, rekaman ilmiah menjadi sulit dipelihara dan diaudit dalam jangka panjang.',
                        ],
                        [
                            'num'   => '04',
                            'title' => 'Templat Generik Berumur Pendek',
                            'body'  => 'Pembuat situs web standar tidak memiliki ketangguhan arsitektural yang dibutuhkan oleh program penerbitan akademik jangka panjang.',
                        ],
                    ],
                ],
                'capabilities' => [
                    'eyebrow' => '03 / Kapabilitas Platform',
                    'title'   => 'Area Kapabilitas Inti & Status Verifikasi.',
                    'note'    => 'Setiap kapabilitas diberi label secara transparan: fitur lapisan CMS yang terverifikasi pada repositori profil ini dibedakan dari kapabilitas mesin jurnal yang menunggu audit engine.',
                    'items'   => [
                        [
                            'code'        => '01',
                            'title'       => 'Manajemen Multi-Jurnal',
                            'description' => 'Tata kelola terstruktur untuk mengoperasikan berbagai jurnal akademik di bawah pengawasan institusional terpadu.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '02',
                            'title'       => 'Manajemen Alur Kerja Editorial',
                            'description' => 'Tahapan editorial yang terdefinisi dari skrining awal meja redaksi hingga pelacakan revisi dan keputusan editorial.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '03',
                            'title'       => 'Penerimaan & Pemrosesan Naskah',
                            'description' => 'Penerimaan naskah terorganisasi dengan metadata penulis terstruktur dan pencatatan versi berkas.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '04',
                            'title'       => 'Manajemen Penelaahan Sejawat (Peer Review)',
                            'description' => 'Penugasan penelaah terkoordinasi, pemantauan ulasan, dan siklus umpan balik editorial.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '05',
                            'title'       => 'Manajemen Publikasi & Edisi',
                            'description' => 'Penjadwalan volume, nomor terbitan, dan artikel untuk rilis publikasi ilmiah yang konsisten.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '06',
                            'title'       => 'Metadata Ilmiah, DOI & Dukungan Indeksasi',
                            'description' => 'Penyelarasan dengan skema metadata ilmiah, pengenal persisten, dan standar keterlacakan akademik.',
                            'status'      => 'Planned / Roadmap',
                        ],
                        [
                            'code'        => '07',
                            'title'       => 'Otomasi Penerbitan & Penyimpanan',
                            'description' => 'Penyimpanan dokumen terkendali, pengelolaan aset media, dan dukungan operasional alur kerja.',
                            'status'      => 'Verified (CMS Layer)',
                        ],
                        [
                            'code'        => '08',
                            'title'       => 'Konfigurasi Administratif & Peran (RBAC)',
                            'description' => 'Kontrol akses berbasis peran terperinci yang memisahkan tanggung jawab Super Admin, Admin, Editor, dan Viewer.',
                            'status'      => 'Verified (CMS Layer)',
                        ],
                    ],
                ],
                'architecture' => [
                    'eyebrow'       => '04 / Teknologi & Arsitektur',
                    'title'         => 'Dirancang untuk Keandalan dan Tata Kelola Institusional.',
                    'description'   => 'IamJOS memisahkan lapisan profil publik institusional dari operasional mesin jurnal inti, sehingga universitas dan penerbit dapat menjaga batas akses yang ketat, kontrak API yang bersih, serta topologi penerapan yang portabel.',
                    'pillars'       => [
                        [
                            'title' => 'Tata Kelola Akses Berbasis Peran (RBAC)',
                            'body'  => 'Hak akses terpisah secara tegas antara peran Super Admin, Admin, Editor, dan Viewer.',
                        ],
                        [
                            'title' => 'Pemisahan Lapisan Profil & Mesin Jurnal',
                            'body'  => 'Komunikasi publik institusional tetap terisolasi dari basis data editorial yang sensitif.',
                        ],
                        [
                            'title' => 'Arsitektur REST yang Mudah Dipelihara',
                            'body'  => 'Dibangun di atas protokol web standar untuk pemeliharaan terukur dan portabilitas jangka panjang.',
                        ],
                    ],
                    'diagram_title' => 'Pemisahan Konseptual Sistem',
                    'layers'        => [
                        [
                            'badge'     => 'Lapisan 01 — Portal Profil & Publikasi Institusional',
                            'items'     => 'Identitas Produk · Kapabilitas · Publikasi · Permintaan Demo',
                            'connector' => '↕ API Publik Read-Only / Batas Terpisah',
                            'style'     => 'dark',
                        ],
                        [
                            'badge'     => 'Lapisan 02 — Inti Konten & Tata Kelola',
                            'items'     => 'RBAC · Halaman · Taksonomi · Aset Media · Navigasi',
                            'connector' => '↕ Aplikasi Mesin Jurnal Terisolasi',
                            'style'     => 'accent',
                        ],
                        [
                            'badge'     => 'Lapisan 03 — Mesin Jurnal Khusus (Aplikasi Terpisah)',
                            'items'     => 'Pengiriman Naskah · Peer Review · Produksi Edisi · Metadata',
                            'connector' => '',
                            'style'     => 'dashed',
                        ],
                    ],
                ],
                'ecosystem' => [
                    'eyebrow' => '05 / Ekosistem Penerbitan Ilmiah',
                    'title'   => 'Dirancang untuk Ekosistem Penerbitan Ilmiah.',
                    'cards'   => [
                        [
                            'title' => 'Institusi & Kantor Riset',
                            'body'  => 'Mendukung penerbit universitas, pusat riset, dan asosiasi akademik yang membutuhkan pengawasan operasional terstruktur lintas jurnal.',
                        ],
                        [
                            'title' => 'Dewan Editorial & Operator',
                            'body'  => 'Memperjelas serah terima antara editor pengelola, penelaah, dan operator administratif tanpa memadati alur kerja harian.',
                        ],
                        [
                            'title' => 'Standar Metadata & Keterlacakan',
                            'body'  => 'Disusun mengikuti disiplin metadata ilmiah dan jalur integrasi masa depan untuk pengenal persisten serta protokol indeksasi.',
                        ],
                    ],
                ],
                'why' => [
                    'eyebrow' => '06 / Mengapa IamJOS',
                    'title'   => 'Mengapa Institusi Memilih Fondasi Penerbitan Khusus.',
                    'cards'   => [
                        [
                            'title' => 'Kejelasan di Atas Dekorasi',
                            'body'  => 'Dirancang untuk pengambil keputusan institusional dan praktisi editorial yang mengutamakan presisi operasional dibanding sensasi pemasaran.',
                        ],
                        [
                            'title' => 'Transparansi Berbasis Bukti',
                            'body'  => 'Pembedaan tegas antara kapabilitas yang sudah terverifikasi, modul mesin jurnal, dan peta jalan pengembangan.',
                        ],
                        [
                            'title' => 'Keberlanjutan Institusional',
                            'body'  => 'Arsitektur terkelola yang dirancang agar tetap mudah dibaca dan diandalkan melintasi siklus penerbitan akademik.',
                        ],
                    ],
                ],
                'publications' => [
                    'eyebrow'  => 'Publikasi & Pembaruan',
                    'title'    => 'Catatan & Pengumuman Terbaru',
                    'cta_text' => 'Lihat semua artikel →',
                ],
                'faq' => [
                    'title' => 'Pertanyaan yang Sering Diajukan (FAQ)',
                ],
                'demo' => [
                    'eyebrow'       => '07 / Keterlibatan',
                    'title'         => 'Ajukan Demonstrasi Produk.',
                    'description'   => 'Evaluasi bagaimana IamJOS selaras dengan operasional jurnal institusi Anda, kebutuhan alur kerja editorial, dan standar tata kelola teknis.',
                    'audience_label'=> 'Siapa yang disarankan menghubungi:',
                    'audience_text' => 'Penerbit universitas, lembaga riset, editor pengelola, dan penyedia layanan penerbitan akademik.',
                    'scope_label'   => 'Ruang lingkup sesi:',
                    'scope_text'    => 'Peninjauan arsitektur, verifikasi kapabilitas, dan diskusi strategi penerapan.',
                    'submit_label'  => 'Kirim Permintaan Demonstrasi',
                    'success_title' => 'Permintaan Demonstrasi Tercatat',
                    'roles'         => [
                        'Pengelola Jurnal / Kantor Editorial',
                        'Pimpinan Universitas / Institusi',
                        'Penerbit Akademik',
                        'Tim Teknis / Infrastruktur TI',
                    ],
                ],
            ],
            'en' => [
                'hero' => [
                    'eyebrow'             => 'Scholarly Publishing Infrastructure',
                    'title'               => 'Structured Infrastructure for Scholarly Publishing.',
                    'subtitle'            => 'A modern technology foundation designed to support academic journal management, structured editorial workflows, and institutional publishing operations.',
                    'cta_label'           => 'Explore Platform Capabilities',
                    'cta_url'             => '#capabilities',
                    'secondary_cta_label' => 'Request Demonstration',
                    'secondary_cta_url'   => '#demonstration',
                    'focus_panel_title'   => 'Institutional Focus',
                    'focus_panel_badge'   => 'SPEC v1',
                    'focus_items'         => [
                        ['label' => 'Category', 'value' => 'Academic Journal Infrastructure'],
                        ['label' => 'Primary Users', 'value' => 'Universities & Editorial Offices'],
                        ['label' => 'Design Standard', 'value' => 'Evidence-First Transparency'],
                    ],
                ],
                'about' => [
                    'eyebrow'    => '01 / About IamJOS',
                    'title'      => 'Built as Infrastructure, Not a Generic Website.',
                    'paragraphs' => [
                        'IamJOS is conceived as a technological foundation for scholarly publishing operations—not a generic website template or an ad-hoc content service. Its purpose is to give universities, research institutions, and academic publishers a disciplined environment for managing journals, editorial processes, and scholarly communication.',
                        'By separating editorial governance from generic web presentation, IamJOS prioritizes operational reliability, clear role boundaries, and transparent capability reporting over marketing decoration.',
                    ],
                ],
                'challenges' => [
                    'eyebrow' => '02 / The Publishing Challenges',
                    'title'   => 'Structural Challenges in Academic Journal Operations.',
                    'items'   => [
                        [
                            'num'   => '01',
                            'title' => 'Fragmented Editorial Operations',
                            'body'  => 'Submissions, reviewer correspondence, and issue production frequently rely on disconnected spreadsheets and email threads.',
                        ],
                        [
                            'num'   => '02',
                            'title' => 'Unclear Institutional Governance',
                            'body'  => 'Academic institutions need explicit boundaries between policy oversight, managing editors, and day-to-day journal operators.',
                        ],
                        [
                            'num'   => '03',
                            'title' => 'Metadata & Archival Inconsistency',
                            'body'  => 'Without structured schemas and document discipline, scholarly records become difficult to maintain and audit over time.',
                        ],
                        [
                            'num'   => '04',
                            'title' => 'Short-Lived Generic Templates',
                            'body'  => 'Standard website builders lack the architectural rigor required for long-term academic publishing programs.',
                        ],
                    ],
                ],
                'capabilities' => [
                    'eyebrow' => '03 / Platform Capabilities',
                    'title'   => 'Core Capability Areas & Verification Status.',
                    'note'    => 'Every capability is labeled transparently: CMS-layer features verified in this profile repository are distinguished from journal-engine capabilities pending engine audit.',
                    'items'   => [
                        [
                            'code'        => '01',
                            'title'       => 'Multi-Journal Management',
                            'description' => 'Structured governance for operating multiple academic journals under unified institutional oversight.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '02',
                            'title'       => 'Editorial Workflow Management',
                            'description' => 'Defined editorial stages from initial desk screening to revision tracking and editorial decision.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '03',
                            'title'       => 'Manuscript Submission & Processing',
                            'description' => 'Organized manuscript intake with structured author metadata and file versioning.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '04',
                            'title'       => 'Peer Review Management',
                            'description' => 'Coordinated reviewer assignment, review tracking, and editorial feedback cycles.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '05',
                            'title'       => 'Publication & Issue Management',
                            'description' => 'Volume, issue, and article scheduling for consistent scholarly publication releases.',
                            'status'      => 'Engine Scope (Pending Verification)',
                        ],
                        [
                            'code'        => '06',
                            'title'       => 'Scholarly Metadata, DOI & Indexing Support',
                            'description' => 'Alignment with scholarly metadata schemas, persistent identifiers, and discoverability standards.',
                            'status'      => 'Planned / Roadmap',
                        ],
                        [
                            'code'        => '07',
                            'title'       => 'Publishing Automation & Storage',
                            'description' => 'Controlled document storage, media asset handling, and operational workflow assistance.',
                            'status'      => 'Verified (CMS Layer)',
                        ],
                        [
                            'code'        => '08',
                            'title'       => 'Administrative & Role Configuration',
                            'description' => 'Granular role-based access control separating Super Admin, Admin, Editor, and Viewer responsibilities.',
                            'status'      => 'Verified (CMS Layer)',
                        ],
                    ],
                ],
                'architecture' => [
                    'eyebrow'       => '04 / Technology & Architecture',
                    'title'         => 'Engineered for Reliability and Institutional Governance.',
                    'description'   => 'IamJOS separates the public institutional profile layer from core journal operations, allowing universities and publishers to maintain strict access boundaries, clean API contracts, and portable deployment topologies.',
                    'pillars'       => [
                        [
                            'title' => 'Role-Based Access Governance',
                            'body'  => 'Distinct permissions across Super Admin, Admin, Editor, and Viewer roles.',
                        ],
                        [
                            'title' => 'Decoupled Profile & Engine Layers',
                            'body'  => 'Public institutional communication remains isolated from sensitive editorial databases.',
                        ],
                        [
                            'title' => 'Maintainable REST Architecture',
                            'body'  => 'Built on standard web protocols for predictable maintenance and long-term portability.',
                        ],
                    ],
                    'diagram_title' => 'Conceptual System Separation',
                    'layers'        => [
                        [
                            'badge'     => 'Layer 01 — Public Profile & Institutional Portal',
                            'items'     => 'Product Identity · Capabilities · Publications · Demo Inquiry',
                            'connector' => '↕ Read-Only Public API / Decoupled Boundary',
                            'style'     => 'dark',
                        ],
                        [
                            'badge'     => 'Layer 02 — Content & Governance Core',
                            'items'     => 'RBAC · Pages · Taxonomies · Media Assets · Navigation',
                            'connector' => '↕ Isolated Journal Engine Application',
                            'style'     => 'accent',
                        ],
                        [
                            'badge'     => 'Layer 03 — Dedicated Journal Engine (Separate Application)',
                            'items'     => 'Manuscript Submission · Peer Review · Issue Production · Metadata',
                            'connector' => '',
                            'style'     => 'dashed',
                        ],
                    ],
                ],
                'ecosystem' => [
                    'eyebrow' => '05 / Scholarly Publishing Ecosystem',
                    'title'   => 'Designed for the Scholarly Publishing Ecosystem.',
                    'cards'   => [
                        [
                            'title' => 'Institutions & Research Offices',
                            'body'  => 'Supports university presses, research centers, and academic societies seeking structured operational oversight across journals.',
                        ],
                        [
                            'title' => 'Editorial Boards & Operators',
                            'body'  => 'Clarifies handoffs between managing editors, reviewers, and administrative operators without crowding daily workflows.',
                        ],
                        [
                            'title' => 'Metadata & Discoverability Standards',
                            'body'  => 'Structured around scholarly metadata discipline and future-ready integration paths for persistent identifiers and indexing protocols.',
                        ],
                    ],
                ],
                'why' => [
                    'eyebrow' => '06 / Why IamJOS',
                    'title'   => 'Why Institutions Choose a Dedicated Publishing Foundation.',
                    'cards'   => [
                        [
                            'title' => 'Clarity Over Decoration',
                            'body'  => 'Designed for institutional decision-makers and editorial practitioners who value operational precision over marketing hype.',
                        ],
                        [
                            'title' => 'Evidence-First Transparency',
                            'body'  => 'Clear distinction between currently verified capabilities, engine modules, and planned roadmap items.',
                        ],
                        [
                            'title' => 'Institutional Continuity',
                            'body'  => 'Maintainable architecture built to remain legible and dependable across academic publishing cycles.',
                        ],
                    ],
                ],
                'publications' => [
                    'eyebrow'  => 'Publications & Updates',
                    'title'    => 'Latest Notes & Announcements',
                    'cta_text' => 'View all articles →',
                ],
                'faq' => [
                    'title' => 'Frequently Asked Questions',
                ],
                'demo' => [
                    'eyebrow'       => '07 / Engagement',
                    'title'         => 'Request a Product Demonstration.',
                    'description'   => "Evaluate how IamJOS aligns with your institution's journal operations, editorial workflow requirements, and technical governance standards.",
                    'audience_label'=> 'Who should reach out:',
                    'audience_text' => 'University presses, research institutions, managing editors, and publishing service providers.',
                    'scope_label'   => 'Session scope:',
                    'scope_text'    => 'Architecture walkthrough, capability verification, and deployment discussion.',
                    'submit_label'  => 'Submit Demonstration Request',
                    'success_title' => 'Demonstration Request Recorded',
                    'roles'         => [
                        'Journal Manager / Editorial Office',
                        'University / Institutional Leadership',
                        'Academic Publisher',
                        'Technical / IT Infrastructure',
                    ],
                ],
            ],
        ];
    }

    /**
     * Seed complete bilingual IamJOS scholarly publishing content (ID + EN).
     */
    public function run(): void
    {
        $admin = User::where('email', 'admin@cms.local')->first() ?? User::first();
        if (! $admin) {
            $this->command->warn('Tidak ada user ditemukan. Jalankan RolesAndPermissionsSeeder terlebih dahulu.');
            return;
        }

        DB::transaction(function () use ($admin) {
            // Reset existing content tables cleanly (preserve users, roles, permissions, media)
            DB::table('post_category')->delete();
            DB::table('post_tag')->delete();
            Post::query()->delete();
            Page::query()->delete();
            Category::query()->delete();
            Tag::query()->delete();
            MenuItem::query()->delete();
            Menu::query()->delete();
            Faq::query()->delete();
            HomepageConfig::query()->delete();

            // 1. Settings (Bilingual ID + EN)
            $settings = [
                'site_name'                    => 'IamJOS',
                'site_tagline'                 => 'Infrastruktur Penerbitan Ilmiah',
                'site_tagline_en'              => 'Scholarly Infrastructure',
                'site_description'             => 'Fondasi teknologi terintegrasi untuk manajemen jurnal akademik, alur kerja editorial terstruktur, dan operasional penerbitan ilmiah institusional.',
                'site_description_en'          => 'Scholarly publishing technology infrastructure designed to support academic journal management, structured editorial workflows, and institutional publishing operations.',
                'contact_email'                => 'editorial@iamjos.org',
                'footer_copyright'             => 'IamJOS. Infrastruktur Penerbitan Ilmiah.',
                'footer_copyright_en'          => 'IamJOS. Scholarly Publishing Infrastructure.',
                'maintenance_mode'             => '0',
                'maintenance_message'          => 'Situs sedang dalam mode pemeliharaan terjadwal.',
                'maintenance_message_en'       => 'The site is currently under scheduled maintenance.',
                'header_cta_label'             => 'Minta Demo',
                'header_cta_label_en'          => 'Request Demo',
                'header_cta_url'               => '/#demonstration',
                'footer_platform_title'        => 'Platform',
                'footer_platform_title_en'     => 'Platform',
                'footer_publications_title'    => 'Publikasi & Keterlibatan',
                'footer_publications_title_en' => 'Publications & Engagement',
                'footer_disclaimer'            => 'Kapabilitas diklasifikasikan secara transparan tanpa klaim yang tidak terverifikasi.',
                'footer_disclaimer_en'         => 'Capabilities classified transparently without unverified claims.',
            ];
            foreach ($settings as $key => $value) {
                Setting::updateOrCreate(['key' => $key], ['value' => $value]);
            }

            // 2. Homepage Config (Single-Row with modern hero + bilingual sections_config)
            $sectionsConfig = self::defaultSectionsConfig();
            HomepageConfig::create([
                'hero_eyebrow'              => $sectionsConfig['id']['hero']['eyebrow'],
                'hero_title'                => $sectionsConfig['id']['hero']['title'],
                'hero_subtitle'             => $sectionsConfig['id']['hero']['subtitle'],
                'hero_cta_label'            => $sectionsConfig['id']['hero']['cta_label'],
                'hero_cta_url'              => $sectionsConfig['id']['hero']['cta_url'],
                'hero_secondary_cta_label'  => $sectionsConfig['id']['hero']['secondary_cta_label'],
                'hero_secondary_cta_url'    => $sectionsConfig['id']['hero']['secondary_cta_url'],
                'hero_bg_preset'            => 'dark_blueprint',
                'hero_bg_image_url'         => '',
                'hero_grid_opacity'         => 65,
                'hero_overlay_opacity'      => 72,
                'hero_show_focus_panel'     => true,
                'hero_text_animation'       => 'fade_up',
                'hero_text_animation_speed' => 'normal',
                'feature_block_1_enabled'   => false,
                'feature_block_2_enabled'   => false,
                'feature_block_3_enabled'   => false,
                'sections_config'           => $sectionsConfig,
                'updated_at'                => now(),
            ]);

            // 3. Categories
            $categoriesData = [
                ['name' => 'Tata Kelola Editorial', 'slug' => 'tata-kelola-editorial'],
                ['name' => 'Infrastruktur Penerbitan', 'slug' => 'infrastruktur-penerbitan'],
                ['name' => 'Pengumuman Platform', 'slug' => 'pengumuman-platform'],
                ['name' => 'Agenda Akademik', 'slug' => 'agenda-akademik'],
            ];
            $categories = [];
            foreach ($categoriesData as $cat) {
                $categories[$cat['slug']] = Category::create($cat);
            }

            // 4. Tags
            $tagsData = [
                ['name' => 'Alur Editorial', 'slug' => 'alur-editorial'],
                ['name' => 'Multi-Jurnal', 'slug' => 'multi-jurnal'],
                ['name' => 'Metadata Ilmiah', 'slug' => 'metadata-ilmiah'],
                ['name' => 'Tata Kelola', 'slug' => 'tata-kelola'],
                ['name' => 'Arsitektur', 'slug' => 'arsitektur'],
                ['name' => 'Lokakarya', 'slug' => 'lokakarya'],
            ];
            $tags = [];
            foreach ($tagsData as $tag) {
                $tags[$tag['slug']] = Tag::create($tag);
            }

            // 5. Static Pages
            $pagesData = [
                [
                    'title'            => 'Tentang IamJOS',
                    'slug'             => 'tentang-iamjos',
                    'meta_title'       => 'Tentang IamJOS — Infrastruktur Penerbitan Ilmiah',
                    'meta_description' => 'Mengenal filosofi, posisi produk, dan peran IamJOS sebagai infrastruktur teknologi pengelolaan jurnal akademik.',
                    'content'          => '<h2>Fondasi Teknologi Penerbitan Ilmiah</h2><p><strong>IamJOS</strong> dirancang sebagai infrastruktur teknologi untuk pengelolaan dan operasional jurnal akademik—bukan sekadar situs web profil generik atau layanan pembuatan laman biasa.</p><p>Pendekatan IamJOS berfokus pada kredibilitas ilmiah, kejelasan tata kelola editorial, serta keandalan operasional jangka panjang bagi universitas, lembaga riset, dan penerbit akademik.</p><h3>Prinsip Utama</h3><ul><li><strong>Kejelasan Peran:</strong> Memisahkan tanggung jawab antara pimpinan institusi, editor pengelola, dan operator harian jurnal.</li><li><strong>Transparansi Kapabilitas:</strong> Menyajikan status modul secara jujur antara fitur yang telah terverifikasi dan modul yang berada dalam ruang lingkup engine jurnal.</li><li><strong>Keberlanjutan Jangka Panjang:</strong> Dibangun di atas arsitektur web standar yang mudah dipelihara dan diaudit.</li></ul>',
                ],
                [
                    'title'            => 'Arsitektur & Tata Kelola Sistem',
                    'slug'             => 'arsitektur-dan-tata-kelola',
                    'meta_title'       => 'Arsitektur & Tata Kelola — IamJOS',
                    'meta_description' => 'Pemisahan lapisan portal profil publik, inti tata kelola konten, dan aplikasi mesin jurnal IamJOS.',
                    'content'          => '<h2>Pemisahan Lapisan Arsitektur</h2><p>Untuk menjaga keamanan dan kejelasan operasional, IamJOS memisahkan lapisan komunikasi publik dari aplikasi mesin pengelolaan jurnal inti.</p><ul><li><strong>Lapisan 1 — Portal Profil &amp; Publikasi:</strong> Menyajikan identitas produk, klasifikasi kapabilitas, artikel, pengumuman, dan jalur permintaan demonstrasi.</li><li><strong>Lapisan 2 — Inti Tata Kelola Konten (RBAC):</strong> Mengelola hak akses berbasis peran (Super Admin, Admin, Editor, Viewer), halaman statis, pustaka media, dan navigasi.</li><li><strong>Lapisan 3 — Mesin Jurnal IamJOS (Aplikasi Terpisah):</strong> Menangani alur penerimaan naskah, penelaahan sejawat (<em>peer review</em>), dan penerbitan isu jurnal.</li></ul>',
                ],
                [
                    'title'            => 'Ekosistem Penerbitan Ilmiah',
                    'slug'             => 'ekosistem-penerbitan-ilmiah',
                    'meta_title'       => 'Ekosistem Penerbitan Ilmiah — IamJOS',
                    'meta_description' => 'Bagaimana IamJOS mendukung institusi akademik, dewan editorial, dan standar metadata ilmiah.',
                    'content'          => '<h2>Menghubungkan Pemangku Kepentingan Akademik</h2><p>Penerbitan ilmiah membutuhkan keteraturan antar-peran dan kepatuhan pada standar dokumentasi akademik.</p><p>IamJOS memetakan kebutuhan untuk pengambil keputusan institusional (universitas, LPPM, lembaga riset) sekaligus memberikan kejelasan operasional bagi manajer jurnal dan staf kantor editorial.</p>',
                ],
                [
                    'title'            => 'Kontak & Permintaan Demonstrasi',
                    'slug'             => 'kontak-dan-demonstrasi',
                    'meta_title'       => 'Kontak & Permintaan Demonstrasi — IamJOS',
                    'meta_description' => 'Jadwalkan sesi diskusi arsitektur dan demonstrasi platform IamJOS untuk institusi Anda.',
                    'content'          => '<h2>Diskusikan Kebutuhan Jurnal Institusi Anda</h2><p>Tim kami terbuka untuk sesi peninjauan arsitektur, klarifikasi status kapabilitas modul, serta evaluasi kesesuaian alur kerja bagi pengelola jurnal universitas dan penerbit akademik.</p><p>Silakan gunakan formulir permintaan demonstrasi pada halaman beranda atau hubungi alamat resmi kantor pengelola.</p>',
                ],
            ];

            foreach ($pagesData as $index => $pageData) {
                Page::create([
                    'title'            => $pageData['title'],
                    'slug'             => $pageData['slug'],
                    'content'          => $pageData['content'],
                    'status'           => 'published',
                    'meta_title'       => $pageData['meta_title'],
                    'meta_description' => $pageData['meta_description'],
                    'author_id'        => $admin->id,
                    'published_at'     => now()->subDays($index + 1),
                ]);
            }

            // 6. Posts (Blog, News, Event)
            $postsData = [
                [
                    'type'             => 'blog',
                    'title'            => 'Mengapa Pengelola Jurnal Membutuhkan Infrastruktur Terstruktur, Bukan Sekadar CMS Umum',
                    'slug'             => 'infrastruktur-terstruktur-untuk-pengelola-jurnal',
                    'excerpt'          => 'Perbedaan mendasar antara CMS situs web umum dan fondasi teknologi yang dirancang untuk tata kelola penerbitan ilmiah.',
                    'meta_title'       => 'Infrastruktur Terstruktur untuk Pengelola Jurnal | IamJOS',
                    'meta_description' => 'Perbedaan mendasar antara CMS situs web umum dan fondasi teknologi yang dirancang untuk tata kelola penerbitan ilmiah.',
                    'content'          => '<p>Banyak pengelola jurnal memulai publikasi menggunakan situs web umum atau alur surat elektronik manual. Seiring bertambahnya jumlah naskah dan terbitan, pendekatan tersebut menimbulkan fragmentasi data dan menyulitkan audit editorial.</p><p>Infrastruktur penerbitan ilmiah memprioritaskan keterlacakan proses, pemisahan peran yang tegas, dan disiplin metadata sejak tahap awal.</p>',
                    'categories'       => ['infrastruktur-penerbitan', 'tata-kelola-editorial'],
                    'tags'             => ['arsitektur', 'tata-kelola', 'alur-editorial'],
                ],
                [
                    'type'             => 'blog',
                    'title'            => 'Prinsip Pemisahan Peran dalam Tata Kelola Kantor Editorial Akademik',
                    'slug'             => 'prinsip-pemisahan-peran-kantor-editorial',
                    'excerpt'          => 'Bagaimana pembagian hak akses Super Admin, Admin, Editor, dan Viewer menjaga integritas operasional penerbitan.',
                    'meta_title'       => 'Pemisahan Peran Editorial | IamJOS',
                    'meta_description' => 'Bagaimana pembagian hak akses Super Admin, Admin, Editor, dan Viewer menjaga integritas operasional penerbitan.',
                    'content'          => '<p>Integritas penerbitan akademik bergantung pada kejelasan siapa yang berhak mengonfigurasi sistem, siapa yang mengelola konten atau keputusan editorial, dan siapa yang hanya memantau laporan.</p><p>Dengan kontrol akses berbasis peran (RBAC), institusi dapat meminimalkan risiko perubahan tidak disengaja pada konfigurasi sistem.</p>',
                    'categories'       => ['tata-kelola-editorial'],
                    'tags'             => ['tata-kelola', 'alur-editorial'],
                ],
                [
                    'type'             => 'news',
                    'title'            => 'Pembaruan Fondasi Portal Profil IamJOS dengan Pendekatan Scientific Minimalism',
                    'slug'             => 'pembaruan-portal-profil-iamjos-scientific-minimalism',
                    'excerpt'          => 'Portal profil IamJOS kini menerapkan standar desain editorial ilmiah dengan klasifikasi kapabilitas yang transparan.',
                    'meta_title'       => 'Pembaruan Portal Profil IamJOS',
                    'meta_description' => 'Portal profil IamJOS kini menerapkan standar desain editorial ilmiah dengan klasifikasi kapabilitas yang transparan.',
                    'content'          => '<p>Portal profil produk IamJOS telah diperbarui dengan pendekatan visual <em>Scientific Minimalism × Modern Editorial Design</em> untuk meningkatkan kejelasan informasi bagi institusi akademik dan tim editorial.</p><p>Setiap area kapabilitas kini disajikan bersama status verifikasinya secara transparan tanpa klaim statistik yang tidak terverifikasi.</p>',
                    'categories'       => ['pengumuman-platform'],
                    'tags'             => ['arsitektur', 'tata-kelola'],
                ],
                [
                    'type'             => 'news',
                    'title'            => 'Standarisasi Dokumentasi Strategi Produk dan Arsitektur Informasi IamJOS',
                    'slug'             => 'standarisasi-dokumentasi-strategi-iamjos',
                    'excerpt'          => 'Dokumentasi konteks, strategi produk, pedoman merek, dan log keputusan telah dibakukan sebagai rujukan pengembangan.',
                    'meta_title'       => 'Standarisasi Dokumentasi IamJOS',
                    'meta_description' => 'Dokumentasi konteks, strategi produk, pedoman merek, dan log keputusan telah dibakukan sebagai rujukan pengembangan.',
                    'content'          => '<p>Seluruh dokumen fondasi produk IamJOS—mulai dari strategi posisi pasar, pedoman merek, proposisi nilai, hingga arsitektur konten—kini terdokumentasi secara terstruktur untuk menjaga konsistensi komunikasi institusional.</p>',
                    'categories'       => ['pengumuman-platform', 'infrastruktur-penerbitan'],
                    'tags'             => ['arsitektur', 'metadata-ilmiah'],
                ],
                [
                    'type'             => 'event',
                    'title'            => 'Sesi Pengenalan Arsitektur & Tata Kelola Infrastruktur Jurnal IamJOS',
                    'slug'             => 'sesi-pengenalan-arsitektur-iamjos',
                    'excerpt'          => 'Peninjauan konsep arsitektur, alur kerja editorial, dan kesiapan implementasi untuk pengelola jurnal institusi.',
                    'meta_title'       => 'Sesi Pengenalan Arsitektur IamJOS',
                    'meta_description' => 'Peninjauan konsep arsitektur, alur kerja editorial, dan kesiapan implementasi untuk pengelola jurnal institusi.',
                    'content'          => '<p>Kegiatan ini ditujukan bagi pimpinan unit penerbitan, pengelola jurnal universitas, dan tim teknis yang ingin mengevaluasi pendekatan infrastruktur IamJOS secara objektif.</p>',
                    'event_start_date' => now()->addDays(14)->setTime(9, 30),
                    'event_end_date'   => now()->addDays(14)->setTime(11, 30),
                    'event_location'   => 'Sesi Daring (Jadwal via Permintaan Demonstrasi)',
                    'categories'       => ['agenda-akademik'],
                    'tags'             => ['lokakarya', 'tata-kelola'],
                ],
                [
                    'type'             => 'event',
                    'title'            => 'Klinik Tata Kelola Metadata & Alur Kerja Kantor Editorial Jurnal',
                    'slug'             => 'klinik-tata-kelola-metadata-editorial',
                    'excerpt'          => 'Diskusi praktik baik pengorganisasian metadata ilmiah, pengarsipan dokumen, dan kejelasan peran tim editorial.',
                    'meta_title'       => 'Klinik Metadata & Alur Editorial',
                    'meta_description' => 'Diskusi praktik baik pengorganisasian metadata ilmiah, pengarsipan dokumen, dan kejelasan peran tim editorial.',
                    'content'          => '<p>Diskusi terarah mengenai penyusunan standar metadata internal dan pemisahan tanggung jawab operasional di kantor editorial jurnal akademik.</p>',
                    'event_start_date' => now()->addDays(28)->setTime(13, 30),
                    'event_end_date'   => now()->addDays(28)->setTime(15, 30),
                    'event_location'   => 'Forum Pengelola Jurnal Akademik (Daring)',
                    'categories'       => ['agenda-akademik', 'tata-kelola-editorial'],
                    'tags'             => ['lokakarya', 'metadata-ilmiah', 'alur-editorial'],
                ],
            ];

            foreach ($postsData as $index => $postData) {
                $catSlugs = $postData['categories'];
                $tagSlugs = $postData['tags'];
                unset($postData['categories'], $postData['tags']);

                $post = Post::create(array_merge($postData, [
                    'status'       => 'published',
                    'author_id'    => $admin->id,
                    'published_at' => now()->subDays($index),
                ]));

                $post->categories()->sync(
                    collect($catSlugs)->map(fn (string $slug) => $categories[$slug]->id)->all()
                );
                $post->tags()->sync(
                    collect($tagSlugs)->map(fn (string $slug) => $tags[$slug]->id)->all()
                );
            }

            // 7. Menus (Header & Footer)
            $headerMenu = Menu::create([
                'name'     => 'Navigasi Utama Publik',
                'position' => 'header',
            ]);
            $headerItems = [
                ['label' => 'Beranda', 'url' => '/', 'sort_order' => 0],
                ['label' => 'Tentang', 'url' => '/#about', 'sort_order' => 1],
                ['label' => 'Kapabilitas', 'url' => '/#capabilities', 'sort_order' => 2],
                ['label' => 'Blog', 'url' => '/blog', 'sort_order' => 3],
                ['label' => 'Berita', 'url' => '/news', 'sort_order' => 4],
                ['label' => 'Agenda', 'url' => '/events', 'sort_order' => 5],
                ['label' => 'Docs', 'url' => '/docs', 'sort_order' => 6],
                ['label' => 'Releases', 'url' => '/releases', 'sort_order' => 7],
            ];
            foreach ($headerItems as $item) {
                MenuItem::create(array_merge($item, ['menu_id' => $headerMenu->id]));
            }

            $footerMenu = Menu::create([
                'name'     => 'Navigasi Footer Publik',
                'position' => 'footer',
            ]);
            $footerItems = [
                ['label' => 'Tentang IamJOS', 'url' => '/page/tentang-iamjos', 'sort_order' => 0],
                ['label' => 'Arsitektur & Tata Kelola', 'url' => '/page/arsitektur-dan-tata-kelola', 'sort_order' => 1],
                ['label' => 'Ekosistem Penerbitan', 'url' => '/page/ekosistem-penerbitan-ilmiah', 'sort_order' => 2],
                ['label' => 'Kontak & Demonstrasi', 'url' => '/page/kontak-dan-demonstrasi', 'sort_order' => 3],
                ['label' => 'Dokumentasi (Docs)', 'url' => '/docs', 'sort_order' => 4],
                ['label' => 'Catatan Rilis (Releases)', 'url' => '/releases', 'sort_order' => 5],
            ];
            foreach ($footerItems as $item) {
                MenuItem::create(array_merge($item, ['menu_id' => $footerMenu->id]));
            }

            // 8. FAQs (Bilingual ID + EN)
            $faqsData = [
                [
                    'question'    => 'Apa itu IamJOS?',
                    'question_en' => 'What is IamJOS?',
                    'answer'      => 'IamJOS adalah platform infrastruktur teknologi penerbitan ilmiah yang dirancang untuk mendukung pengelolaan jurnal akademik, alur kerja editorial terstruktur, dan tata kelola operasional penerbitan institusional.',
                    'answer_en'   => 'IamJOS is a scholarly publishing technology infrastructure platform designed to support academic journal management, structured editorial workflows, and institutional publishing governance.',
                    'order_index' => 1,
                ],
                [
                    'question'    => 'Apakah IamJOS merupakan agensi jasa publikasi atau konsultan akreditasi?',
                    'question_en' => 'Is IamJOS a publication service agency or accreditation consultant?',
                    'answer'      => 'Bukan. IamJOS adalah infrastruktur teknologi (perangkat lunak), bukan layanan penyedia reviewer manusia, copyediting manual, atau pihak yang menjamin status akreditasi maupun indeksasi tertentu.',
                    'answer_en'   => 'No. IamJOS is software infrastructure—not a human reviewer agency, manual copyediting service, or entity guaranteeing specific accreditation or indexing outcomes.',
                    'order_index' => 2,
                ],
                [
                    'question'    => 'Mengapa setiap kapabilitas diberi label status yang berbeda?',
                    'question_en' => 'Why does each capability carry a different verification status badge?',
                    'answer'      => 'Sebagai komitmen transparansi berbasis bukti, fitur lapisan CMS profil yang sudah terverifikasi dipisahkan secara tegas dari modul mesin jurnal inti yang verifikasinya mengikuti aplikasi engine IamJOS.',
                    'answer_en'   => 'As an evidence-first transparency commitment, CMS-layer features verified in this profile repository are explicitly distinguished from core journal engine modules.',
                    'order_index' => 3,
                ],
                [
                    'question'    => 'Bagaimana pembagian hak akses pengguna pada panel pengelolaan?',
                    'question_en' => 'How are user permissions organized in the management panel?',
                    'answer'      => 'Sistem menerapkan kontrol akses berbasis peran (RBAC) yang terdiri dari Super Admin, Admin, Editor, dan Viewer agar batas wewenang operasional tetap terjaga.',
                    'answer_en'   => 'The system enforces Role-Based Access Control (RBAC) across Super Admin, Admin, Editor, and Viewer roles to preserve clear operational boundaries.',
                    'order_index' => 4,
                ],
                [
                    'question'    => 'Bagaimana institusi dapat menjadwalkan sesi demonstrasi IamJOS?',
                    'question_en' => 'How can an institution schedule an IamJOS demonstration session?',
                    'answer'      => 'Anda dapat mengisi formulir Permintaan Demonstrasi pada bagian bawah halaman beranda dengan menyertakan nama institusi, peran, dan ruang lingkup kebutuhan jurnal Anda.',
                    'answer_en'   => 'You can complete the Demonstration Request form at the bottom of the homepage with your institution name, role, and journal operational scope.',
                    'order_index' => 5,
                ],
            ];

            foreach ($faqsData as $faq) {
                Faq::create(array_merge($faq, [
                    'status'     => 'published',
                    'created_by' => $admin->id,
                ]));
            }
        });

        $this->command->info('IamjosContentSeeder berhasil dijalankan: data bilingual ID + EN tersinkron ke SQLite.');
    }
}
