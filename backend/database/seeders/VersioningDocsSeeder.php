<?php

namespace Database\Seeders;

use App\Models\DocGuide;
use App\Models\DocPage;
use App\Models\ProductVersion;
use Illuminate\Database\Seeder;

class VersioningDocsSeeder extends Seeder
{
    private function figure(string $filename, string $alt, string $caption): string
    {
        return sprintf(
            '<figure class="iamjos-doc-figure"><img src="/storage/docs/%s" alt="%s" loading="lazy" /><figcaption>%s</figcaption></figure>',
            $filename,
            htmlspecialchars($alt, ENT_QUOTES, 'UTF-8'),
            htmlspecialchars($caption, ENT_QUOTES, 'UTF-8'),
        );
    }

    public function run(): void
    {
        // 1. Seed Versions (v1.1 Current LTS & v1.0 Legacy)
        $v11 = ProductVersion::updateOrCreate(
            ['version' => 'v1.1'],
            [
                'label' => 'IamJOS v1.1 (Current LTS)',
                'status' => 'lts',
                'is_default' => true,
                'released_at' => '2026-11-15',
                'summary_id' => 'Rilis stabil jangka panjang (LTS) dengan peningkatan alur peer-review, ekspor Crossref/JATS XML, statistik COUNTER R5, dan tata kelola multi-jurnal.',
                'summary_en' => 'Long-Term Support (LTS) release featuring refined peer-review workflows, Crossref/JATS XML exports, COUNTER R5 metrics, and multi-journal governance.',
                'changelog_id' => "<h3>Pembaruan Utama v1.1</h3><ul><li><strong>Ditambahkan:</strong> Ekspor metadata Crossref DOI otomatis dan generator JATS XML.</li><li><strong>Ditambahkan:</strong> Endpoint statistik COUNTER R5 untuk pelaporan perpustakaan &amp; pengindeks.</li><li><strong>Disempurnakan:</strong> Alur penugasan penelaah (double-blind review) dengan pengingat tenggat otomatis.</li><li><strong>Keamanan:</strong> Pemisahan hak akses RBAC untuk Super Admin, Journal Manager, Editor, dan Reviewer.</li></ul>",
                'changelog_en' => "<h3>Key Highlights in v1.1</h3><ul><li><strong>Added:</strong> Automated Crossref DOI metadata export and JATS XML generator.</li><li><strong>Added:</strong> COUNTER R5 statistics endpoints for institutional libraries and harvesters.</li><li><strong>Improved:</strong> Double-blind reviewer assignment workflow with automated due-date reminders.</li><li><strong>Security:</strong> Granular RBAC boundaries across Super Admin, Journal Manager, Editor, and Reviewer roles.</li></ul>",
                'download_url' => '/#demonstration',
                'upgrade_guide_url' => '/docs/v1.1/administration/instalasi-upgrade',
                'sort_order' => 1,
                'is_published' => true,
            ],
        );

        $v10 = ProductVersion::updateOrCreate(
            ['version' => 'v1.0'],
            [
                'label' => 'IamJOS v1.0 (Initial Release)',
                'status' => 'legacy',
                'is_default' => false,
                'released_at' => '2026-05-01',
                'summary_id' => 'Rilis perdana infrastruktur penerbitan jurnal akademik IamJOS dengan fondasi multi-jurnal, pengiriman naskah, dan publikasi terbitan.',
                'summary_en' => 'Initial release of the IamJOS academic publishing infrastructure with multi-journal foundation, manuscript submission, and issue publishing.',
                'changelog_id' => "<h3>Catatan Rilis v1.0</h3><ul><li><strong>Rilis Perdana:</strong> Manajemen multi-jurnal, pengiriman naskah penulis, dan alur editorial dasar.</li><li><strong>Publikasi:</strong> Pengelolaan Volume, Nomor (Issue), serta arsip artikel PDF.</li></ul>",
                'changelog_en' => "<h3>Release Notes v1.0</h3><ul><li><strong>Initial Release:</strong> Multi-journal management, author submission intake, and core editorial workflow.</li><li><strong>Publishing:</strong> Volume, Issue, and PDF galley archive management.</li></ul>",
                'download_url' => '/#demonstration',
                'upgrade_guide_url' => '/docs/v1.0/getting-started/pengenalan-iamjos',
                'sort_order' => 2,
                'is_published' => true,
            ],
        );

        // Real captured UI figures from iamjos-php
        $figSiteAdminId = $this->figure('iamjos-site-admin.png', 'Site Administration IamJOS', 'Gambar 1 — Halaman Site Administration pada engine IamJOS yang mengelola multi-jurnal, pengaturan situs, dan migrasi OJS SQL.');
        $figSiteAdminEn = $this->figure('iamjos-site-admin.png', 'IamJOS Site Administration', 'Figure 1 — IamJOS Site Administration dashboard overseeing hosted journals, site settings, and OJS SQL migration.');

        $figDashboardId = $this->figure('iamjos-dashboard.png', 'Dasbor Jurnal IamJOS', 'Gambar 2 — Tampilan Dasbor Jurnal (JIT) dengan navigasi Workflow, Settings, Statistics, serta Quick Actions.');
        $figDashboardEn = $this->figure('iamjos-dashboard.png', 'IamJOS Journal Dashboard', 'Figure 2 — Journal Dashboard (JIT) showing Workflow, Settings, Statistics navigation, KPI summary, and Quick Actions.');

        $figSubCreateId = $this->figure('iamjos-submission-create.png', 'Formulir Pengiriman Naskah Baru', 'Gambar 3 — Halaman New Submission pada engine IamJOS untuk mengunggah manuskrip dan melengkapi metadata penulis.');
        $figSubCreateEn = $this->figure('iamjos-submission-create.png', 'New Manuscript Submission Form', 'Figure 3 — IamJOS New Submission workflow for manuscript upload, metadata entry, and contributor declarations.');

        $figSubListId = $this->figure('iamjos-submissions-list.png', 'Daftar Naskah Submissions', 'Gambar 4 — Halaman Submissions pada engine IamJOS untuk memantau status naskah aktif, revisi, dan arsip pengiriman.');
        $figSubListEn = $this->figure('iamjos-submissions-list.png', 'Submissions Listing Panel', 'Figure 4 — IamJOS Submissions panel for tracking active manuscripts, revision requests, and submission history.');

        $figEditorialId = $this->figure('iamjos-editorial-queue.png', 'Antrean Editorial Submission Queue', 'Gambar 5 — Antrean naskah (Submission Queue) bagi Editor untuk melakukan desk screening dan penugasan penelaah.');
        $figEditorialEn = $this->figure('iamjos-editorial-queue.png', 'Editorial Submission Queue', 'Figure 5 — Editor Submission Queue for desk screening, stage filtering, and assigning peer reviewers.');

        $figReviewerId = $this->figure('iamjos-reviewer-panel.png', 'Panel Penelaah My Reviews', 'Gambar 6 — Halaman My Reviews pada engine IamJOS tempat penelaah melihat undangan aktif dan mengirimkan rekomendasi.');
        $figReviewerEn = $this->figure('iamjos-reviewer-panel.png', 'Peer Reviewer My Reviews Panel', 'Figure 6 — IamJOS My Reviews workspace where peer reviewers accept invitations and submit scholarly evaluations.');

        $figIssuesId = $this->figure('iamjos-issues-management.png', 'Manajemen Terbitan Issue Management', 'Gambar 7 — Halaman Issue Management pada engine IamJOS untuk mengelola Future Issues, Back Issues, dan jadwal publikasi.');
        $figIssuesEn = $this->figure('iamjos-issues-management.png', 'Issue Management Workspace', 'Figure 7 — IamJOS Issue Management screen for scheduling Future Issues, Back Issues, and publishing releases.');

        $figSysSettingsId = $this->figure('iamjos-system-settings.png', 'Pengaturan Sistem IamJOS', 'Gambar 8 — Halaman System Settings pada Admin Panel IamJOS untuk konfigurasi teknis, SMTP, dan pemeliharaan sistem.');
        $figSysSettingsEn = $this->figure('iamjos-system-settings.png', 'IamJOS System Settings', 'Figure 8 — IamJOS System Settings panel for technical configuration, mail delivery, and installation maintenance.');

        $figCrossrefId = $this->figure('iamjos-crossref-export.png', 'Plugin Ekspor Crossref XML', 'Gambar 9 — Halaman Crossref XML Export Plugin di menu Tools untuk konfigurasi Depositor, kredensial DOI, dan ekspor metadata.');
        $figCrossrefEn = $this->figure('iamjos-crossref-export.png', 'Crossref XML Export Plugin', 'Figure 9 — Crossref XML Export Plugin screen under Tools for Depositor setup, DOI credentials, and XML deposit.');

        // 2. Seed 6 Role-Based Guides (PKP Docs style) for v1.1
        $guidesData = [
            [
                'slug' => 'getting-started',
                'role_badge_id' => 'Memulai',
                'role_badge_en' => 'Getting Started',
                'title_id' => 'Pengenalan & Memulai IamJOS',
                'title_en' => 'Getting Started with IamJOS',
                'description_id' => 'Gambaran umum arsitektur, peran pengguna, dan langkah cepat memahami siklus penerbitan jurnal ilmiah.',
                'description_en' => 'Overview of system architecture, user roles, and a quickstart walkthrough of the scholarly publishing lifecycle.',
                'sort_order' => 1,
                'pages' => [
                    [
                        'slug' => 'pengenalan-iamjos',
                        'title_id' => '1. Pengenalan Ekosistem IamJOS',
                        'title_en' => '1. Introduction to the IamJOS Ecosystem',
                        'content_id' => "<h2>Apa itu IamJOS?</h2><p>IamJOS adalah infrastruktur penerbitan jurnal ilmiah modern yang dirancang untuk universitas, lembaga riset, dan penerbit akademik. Sistem ini memisahkan tata kelola editorial dari tampilan portal publik agar operasional jurnal tetap terstruktur dan mudah diaudit.</p>{$figSiteAdminId}<h2>Peran Utama dalam Sistem</h2><p>Setiap pengguna di IamJOS memiliki batas wewenang yang jelas:</p><ul><li><strong>Journal Manager:</strong> Mengatur konfigurasi jurnal, kebijakan, dan penugasan tim redaksi.</li><li><strong>Editor:</strong> Melakukan desk screening, menugaskan reviewer, dan menerbitkan keputusan editorial.</li><li><strong>Reviewer:</strong> Menelaah naskah secara objektif sesuai rubrik penilaian.</li><li><strong>Author:</strong> Mengirimkan naskah, melacak status, dan mengunggah revisi.</li></ul><h2>Siklus Penerbitan</h2><p>Alur kerja standar berjalan melalui 4 tahap terukur: <em>Submission → Peer Review → Copyediting → Production &amp; Issue Release</em>.</p>",
                        'content_en' => "<h2>What is IamJOS?</h2><p>IamJOS is a modern scholarly journal publishing infrastructure built for universities, research centers, and academic publishers. It decouples editorial governance from public web presentation for reliable, auditable operations.</p>{$figSiteAdminEn}<h2>Core System Roles</h2><ul><li><strong>Journal Manager:</strong> Configures journal policies, metadata, and editorial teams.</li><li><strong>Editor:</strong> Conducts desk screening, assigns reviewers, and records editorial decisions.</li><li><strong>Reviewer:</strong> Evaluates manuscripts objectively using structured review forms.</li><li><strong>Author:</strong> Submits manuscripts, tracks status, and uploads revisions.</li></ul><h2>Publishing Lifecycle</h2><p>Every manuscript progresses through four transparent stages: <em>Submission → Peer Review → Copyediting → Production &amp; Issue Release</em>.</p>",
                    ],
                    [
                        'slug' => 'navigasi-dasbor',
                        'title_id' => '2. Navigasi Dasbor & Akun Pengguna',
                        'title_en' => '2. Dashboard Navigation & User Accounts',
                        'content_id' => "<h2>Masuk ke Panel Kerja</h2><p>Gunakan akun institusi Anda untuk masuk ke dasbor jurnal. Menu di sisi kiri terbagi menjadi kelompok <strong>Workflow</strong>, <strong>Settings</strong>, dan <strong>Statistics</strong> yang menyesuaikan otomatis dengan peran Anda.</p>{$figDashboardId}<h2>Mengelola Profil &amp; Keamanan</h2><p>Melalui panel <strong>Quick Actions → Edit Profile</strong>, pastikan informasi afiliasi, ORCID iD, dan bidang kepakaran selalu mutakhir agar Editor mudah menemukan Anda saat penugasan penelaahan.</p>",
                        'content_en' => "<h2>Signing In</h2><p>Use your institutional credentials to sign in to your journal dashboard. The left sidebar organizes tools into <strong>Workflow</strong>, <strong>Settings</strong>, and <strong>Statistics</strong> based on your assigned role.</p>{$figDashboardEn}<h2>Managing Profile &amp; Security</h2><p>From <strong>Quick Actions → Edit Profile</strong>, keep your institutional affiliation, ORCID iD, and research keywords up to date so Editors can accurately match review assignments.</p>",
                    ],
                ],
            ],
            [
                'slug' => 'author-guide',
                'role_badge_id' => 'Penulis',
                'role_badge_en' => 'Author Guide',
                'title_id' => 'Panduan Penulis & Pengiriman Naskah',
                'title_en' => 'Author Guide & Manuscript Submission',
                'description_id' => 'Langkah-langkah menyiapkan naskah, mengisi metadata penulis, mengirim manuskrip, hingga merespons revisi.',
                'description_en' => 'Step-by-step instructions for manuscript preparation, author metadata entry, submission, and handling revisions.',
                'sort_order' => 2,
                'pages' => [
                    [
                        'slug' => 'mengirim-naskah-baru',
                        'title_id' => '1. Mengirim Naskah Baru',
                        'title_en' => '1. Submitting a New Manuscript',
                        'content_id' => "<h2>Persiapan Sebelum Mengirim</h2><p>Pastikan naskah telah mengikuti templat jurnal, menghilangkan identitas penulis untuk keperluan <em>double-blind review</em>, dan menyiapkan abstrak serta kata kunci.</p>{$figSubCreateId}<h2>Tahapan Formulir Pengiriman</h2><ol><li>Pilih Bagian/Section jurnal yang sesuai melalui tombol <strong>+ New Submission</strong>.</li><li>Unggah file naskah utama (.docx / .pdf) beserta file pendukung jika ada.</li><li>Lengkapi metadata judul, abstrak, daftar kontributor, dan referensi.</li><li>Konfirmasi pernyataan orisinalitas dan kirim naskah.</li></ol>",
                        'content_en' => "<h2>Pre-Submission Checklist</h2><p>Ensure your manuscript follows the journal template, strips author-identifying metadata for double-blind review, and includes a structured abstract and keywords.</p>{$figSubCreateEn}<h2>Submission Steps</h2><ol><li>Click <strong>+ New Submission</strong> and select the appropriate Journal Section.</li><li>Upload the main manuscript file (.docx / .pdf) and any supplementary datasets.</li><li>Complete title, abstract, contributor metadata, and references.</li><li>Confirm originality and finalize submission.</li></ol>",
                    ],
                    [
                        'slug' => 'mengunggah-revisi',
                        'title_id' => '2. Menanggapi Komentar & Mengunggah Revisi',
                        'title_en' => '2. Responding to Reviews & Uploading Revisions',
                        'content_id' => "<h2>Membaca Keputusan Editorial</h2><p>Buka menu <strong>Workflow → Submissions</strong> untuk melihat status naskah Anda. Ketika Editor mengirimkan keputusan <em>Revisions Required</em>, klik naskah terkait untuk membaca seluruh catatan penelaah.</p>{$figSubListId}<h2>Mengunggah File Revisi</h2><p>Unggah naskah yang telah diperbaiki beserta surat tanggapan (<em>Response to Reviewers</em>) melalui panel revisi pada detail naskah.</p>",
                        'content_en' => "<h2>Reading Editorial Decisions</h2><p>Open <strong>Workflow → Submissions</strong> to monitor your active manuscripts. When an Editor issues a <em>Revisions Required</em> decision, open the submission to inspect all reviewer feedback.</p>{$figSubListEn}<h2>Uploading Revised Files</h2><p>Upload the revised manuscript along with your <em>Response to Reviewers</em> letter via the revision upload panel.</p>",
                    ],
                ],
            ],
            [
                'slug' => 'editorial-workflow',
                'role_badge_id' => 'Editor',
                'role_badge_en' => 'Editorial Workflow',
                'title_id' => 'Alur Kerja Editor & Keputusan Redaksi',
                'title_en' => 'Editorial Workflow & Decisions',
                'description_id' => 'Panduan desk screening, penugasan reviewer, pemantauan tenggat, serta pencatatan keputusan editorial.',
                'description_en' => 'Guidance for desk screening, reviewer assignment, deadline tracking, and recording formal editorial decisions.',
                'sort_order' => 3,
                'pages' => [
                    [
                        'slug' => 'desk-screening-dan-penugasan',
                        'title_id' => '1. Desk Screening & Penugasan Reviewer',
                        'title_en' => '1. Desk Screening & Reviewer Assignment',
                        'content_id' => "<h2>Evaluasi Awal (Desk Screening)</h2><p>Editor memeriksa kesesuaian ruang lingkup jurnal, kelengkapan metadata, dan tingkat kemiripan melalui halaman <strong>Submission Queue</strong> sebelum meneruskan naskah ke tahap <em>Peer Review</em>.</p>{$figEditorialId}<h2>Menugaskan Penelaah</h2><p>Buka detail naskah dari antrean, klik tab <strong>Review</strong>, lalu pilih minimal dua penelaah sesuai kata kunci kepakaran dan tentukan tanggal jatuh tempo ulasan.</p>",
                        'content_en' => "<h2>Initial Desk Screening</h2><p>Editors verify scope alignment, metadata completeness, and similarity checks inside the <strong>Submission Queue</strong> before advancing a manuscript to <em>Peer Review</em>.</p>{$figEditorialEn}<h2>Assigning Reviewers</h2><p>Open a manuscript from the queue, switch to the <strong>Review</strong> tab, match at least two subject-matter reviewers, and set clear response and review deadlines.</p>",
                    ],
                    [
                        'slug' => 'keputusan-editorial',
                        'title_id' => '2. Mencatat Keputusan Editorial',
                        'title_en' => '2. Recording Editorial Decisions',
                        'content_id' => "<h2>Opsi Keputusan</h2><p>Berdasarkan rekomendasi penelaah di halaman <strong>Submissions</strong>, Editor dapat memilih: <em>Accept Submission</em>, <em>Request Revisions</em>, <em>Resubmit for Review</em>, atau <em>Decline Submission</em>.</p>{$figSubListId}<h2>Transisi ke Copyediting</h2><p>Naskah yang diterima otomatis berpindah ke antrean <strong>Copyediting</strong> untuk penyelarasan bahasa dan tata letak produksi.</p>",
                        'content_en' => "<h2>Decision Options</h2><p>Based on reviewer recommendations inside <strong>Submissions</strong>, Editors record: <em>Accept Submission</em>, <em>Request Revisions</em>, <em>Resubmit for Review</em>, or <em>Decline Submission</em>.</p>{$figSubListEn}<h2>Moving to Copyediting</h2><p>Accepted manuscripts automatically transition to the <strong>Copyediting</strong> stage for final proofing and layout preparation.</p>",
                    ],
                ],
            ],
            [
                'slug' => 'reviewer-guide',
                'role_badge_id' => 'Reviewer',
                'role_badge_en' => 'Peer Review',
                'title_id' => 'Panduan Penelaah (Peer Reviewer)',
                'title_en' => 'Peer Reviewer Guide',
                'description_id' => 'Tata cara menerima undangan penelaahan, mengunduh naskah anonim, dan mengirimkan rekomendasi ilmiah.',
                'description_en' => 'How to accept review invitations, download anonymized manuscripts, and submit structured scholarly evaluations.',
                'sort_order' => 4,
                'pages' => [
                    [
                        'slug' => 'melakukan-penelaahan',
                        'title_id' => '1. Menerima Undangan & Mengisi Ulasan',
                        'title_en' => '1. Accepting Invitations & Completing Reviews',
                        'content_id' => "<h2>Konfirmasi Kesediaan</h2><p>Buka menu <strong>Workflow → My Reviews</strong> untuk melihat daftar undangan penelaahan aktif. Pastikan tidak ada konflik kepentingan sebelum menyetujui penelaahan.</p>{$figReviewerId}<h2>Mengirimkan Rekomendasi</h2><p>Unduh berkas naskah anonim, lengkapi komentar untuk Penulis dan catatan rahasia untuk Editor, lalu pilih rekomendasi akhir sebelum menekan tombol <strong>Submit Review</strong>.</p>",
                        'content_en' => "<h2>Confirming Availability</h2><p>Navigate to <strong>Workflow → My Reviews</strong> to view active review invitations. Verify there are no competing interests before accepting the assignment.</p>{$figReviewerEn}<h2>Submitting Your Evaluation</h2><p>Download the anonymized files, provide constructive comments for the Author and confidential notes for the Editor, select a recommendation, and click <strong>Submit Review</strong>.</p>",
                    ],
                ],
            ],
            [
                'slug' => 'journal-manager',
                'role_badge_id' => 'Pengelola Jurnal',
                'role_badge_en' => 'Journal Manager',
                'title_id' => 'Pengelolaan Jurnal & Terbitan (Issue)',
                'title_en' => 'Journal & Issue Management',
                'description_id' => 'Mengatur profil jurnal, susunan dewan redaksi, penjadwalan volume/nomor, dan publikasi edisi.',
                'description_en' => 'Managing journal profiles, editorial boards, volume/issue scheduling, and publishing complete journal issues.',
                'sort_order' => 5,
                'pages' => [
                    [
                        'slug' => 'manajemen-terbitan-issue',
                        'title_id' => '1. Membuat & Menerbitkan Edisi (Issue)',
                        'title_en' => '1. Creating & Publishing an Issue',
                        'content_id' => "<h2>Membuat Future Issue</h2><p>Buka menu <strong>Workflow → Issues</strong> pada panel jurnal, lalu buat nomor baru di tab <em>Future Issues</em> dengan mengisi Volume, Nomor, Tahun, dan sampul edisi.</p>{$figIssuesId}<h2>Menjadwalkan Artikel &amp; Publikasi</h2><p>Setelah seluruh artikel berstatus <em>Production Ready</em> dan memiliki berkas PDF/Galley, jadwalkan ke edisi target lalu klik <strong>Publish Issue</strong>.</p>",
                        'content_en' => "<h2>Creating a Future Issue</h2><p>Navigate to <strong>Workflow → Issues</strong> and create a new release under <em>Future Issues</em> with Volume, Number, Year, and cover artwork.</p>{$figIssuesEn}<h2>Scheduling Articles &amp; Publishing</h2><p>Assign production-ready articles with final PDF/JATS galleys to the target issue, verify the Table of Contents order, and click <strong>Publish Issue</strong>.</p>",
                    ],
                ],
            ],
            [
                'slug' => 'administration',
                'role_badge_id' => 'Administrator',
                'role_badge_en' => 'Administration',
                'title_id' => 'Instalasi, Crossref DOI & Pengindeksan',
                'title_en' => 'Installation, Crossref DOI & Indexing',
                'description_id' => 'Panduan instalasi server, upgrade versi, ekspor Crossref/JATS XML, LOCKSS, dan statistik COUNTER R5.',
                'description_en' => 'Server deployment, version upgrades, Crossref/JATS XML metadata export, LOCKSS archiving, and COUNTER R5 reporting.',
                'sort_order' => 6,
                'pages' => [
                    [
                        'slug' => 'instalasi-upgrade',
                        'title_id' => '1. Instalasi & Panduan Upgrade Versi',
                        'title_en' => '1. Installation & Version Upgrade Guide',
                        'content_id' => "<h2>Prasyarat &amp; Pengaturan Sistem</h2><p>IamJOS membutuhkan PHP 8.2+, ekstensi PDO/PostgreSQL atau SQLite, Composer, serta Node.js 20+. Seluruh parameter teknis dapat dikelola langsung melalui panel <strong>System Settings</strong>.</p>{$figSysSettingsId}<h2>Langkah Upgrade ke v1.1</h2><ol><li>Cadangkan database dan direktori <code>storage/</code>.</li><li>Tarik rilis terbaru dan jalankan <code>php artisan migrate --force</code>.</li><li>Bersihkan cache konfigurasi dan verifikasi endpoint <code>/api/v1/health</code>.</li></ol>",
                        'content_en' => "<h2>System Requirements &amp; Settings</h2><p>IamJOS requires PHP 8.2+, PDO/PostgreSQL or SQLite extensions, Composer, and Node.js 20+. Application-wide parameters are managed inside <strong>System Settings</strong>.</p>{$figSysSettingsEn}<h2>Upgrading to v1.1</h2><ol><li>Back up your database and <code>storage/</code> directory.</li><li>Pull the target release and run <code>php artisan migrate --force</code>.</li><li>Clear config caches and verify <code>/api/v1/health</code>.</li></ol>",
                    ],
                    [
                        'slug' => 'crossref-jats-counter',
                        'title_id' => '2. Ekspor Crossref DOI, JATS XML & COUNTER R5',
                        'title_en' => '2. Crossref DOI, JATS XML & COUNTER R5',
                        'content_id' => "<h2>Ekspor Metadata Crossref</h2><p>Buka menu <strong>Settings → Tools → Crossref XML Export Plugin</strong> untuk mengisi data <em>Depositor</em>, kredensial akun Crossref, memvalidasi prefix DOI, dan mengunduh berkas XML bagi setiap edisi terbit.</p>{$figCrossrefId}<h2>Statistik COUNTER R5</h2><p>Harvester perpustakaan dapat mengakses laporan penggunaan standar secara langsung melalui <code>GET /api/v1/counter/tr/{journal}</code> dan <code>GET /api/v1/counter/ir/{journal}</code>.</p>",
                        'content_en' => "<h2>Crossref Metadata Export</h2><p>Open <strong>Settings → Tools → Crossref XML Export Plugin</strong> to configure Depositor info, Crossref credentials, validate DOI prefixes, and export or deposit XML packages for published issues.</p>{$figCrossrefEn}<h2>COUNTER R5 Statistics</h2><p>Library harvesters can retrieve standardized usage reports via <code>GET /api/v1/counter/tr/{journal}</code> and <code>GET /api/v1/counter/ir/{journal}</code>.</p>",
                    ],
                ],
            ],
        ];

        foreach ($guidesData as $gData) {
            $pages = $gData['pages'];
            unset($gData['pages']);

            $guide = DocGuide::updateOrCreate(
                ['version_id' => $v11->id, 'slug' => $gData['slug']],
                array_merge($gData, ['is_published' => true]),
            );

            foreach ($pages as $idx => $pData) {
                DocPage::updateOrCreate(
                    ['guide_id' => $guide->id, 'slug' => $pData['slug']],
                    array_merge($pData, [
                        'sort_order' => $idx + 1,
                        'is_published' => true,
                    ]),
                );
            }
        }

        // Seed minimal legacy docs for v1.0 so Version Switcher works immediately
        $v10Guide = DocGuide::updateOrCreate(
            ['version_id' => $v10->id, 'slug' => 'getting-started'],
            [
                'role_badge_id' => 'Memulai (Legacy)',
                'role_badge_en' => 'Getting Started (Legacy)',
                'title_id' => 'Pengenalan IamJOS v1.0',
                'title_en' => 'Getting Started with IamJOS v1.0',
                'description_id' => 'Arsip dokumentasi rilis perdana v1.0. Disarankan beralih ke versi v1.1 LTS.',
                'description_en' => 'Archived documentation for initial release v1.0. Upgrading to v1.1 LTS is recommended.',
                'sort_order' => 1,
                'is_published' => true,
            ],
        );

        DocPage::updateOrCreate(
            ['guide_id' => $v10Guide->id, 'slug' => 'pengenalan-iamjos'],
            [
                'title_id' => '1. Pengenalan IamJOS v1.0 (Arsip)',
                'title_en' => '1. Introduction to IamJOS v1.0 (Archived)',
                'content_id' => "<h2>Dokumentasi Arsip v1.0</h2><p>Halaman ini merupakan arsip dokumentasi untuk rilis perdana IamJOS v1.0. Untuk fitur terbaru seperti Crossref Export dan COUNTER R5, silakan beralih ke <strong>v1.1 (Current LTS)</strong> melalui pemilih versi di atas.</p>{$figSiteAdminId}",
                'content_en' => "<h2>Archived v1.0 Documentation</h2><p>This page is the archived documentation for IamJOS v1.0. For newer capabilities including Crossref Export and COUNTER R5, switch to <strong>v1.1 (Current LTS)</strong> using the version selector above.</p>{$figSiteAdminEn}",
                'sort_order' => 1,
                'is_published' => true,
            ],
        );
    }
}
