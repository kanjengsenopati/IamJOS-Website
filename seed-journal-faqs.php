<?php
// Seed FAQ content for IamJOS journal system
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Clear existing FAQs first (optional)
    $db->exec("DELETE FROM faqs");
    
    $journalFAQs = [
        [
            'question' => 'Apa itu IamJOS dan bagaimana perbedaannya dengan OJS?',
            'answer' => 'IamJOS (Integrated Management of Journal System) adalah sistem manajemen jurnal modern yang menggantikan Open Journal System (OJS). IamJOS menawarkan interface yang lebih user-friendly, fitur AI untuk deteksi plagiarisme, sistem peer review otomatis, dan integrasi yang lebih baik dengan database sitasi internasional.',
            'category' => 'Sistem IamJOS',
            'sort_order' => 1
        ],
        [
            'question' => 'Bagaimana cara mendaftar sebagai penulis di IamJOS?',
            'answer' => 'Untuk mendaftar sebagai penulis: 1) Klik "Register" di halaman utama IamJOS, 2) Pilih peran "Author", 3) Isi formulir registrasi dengan data lengkap termasuk afiliasi institusi, 4) Verifikasi email yang dikirimkan sistem, 5) Login dan lengkapi profil Anda di dashboard.',
            'category' => 'Registrasi & Akun',
            'sort_order' => 2
        ],
        [
            'question' => 'Apa saja dokumen yang diperlukan untuk submission?',
            'answer' => 'Dokumen yang diperlukan untuk submission: 1) Main manuscript (file .docx atau .pdf tanpa identitas penulis), 2) Title page (halaman terpisah dengan identitas semua penulis), 3) Cover letter untuk editor, 4) Supplementary files (data pendukung, jika ada), 5) Copyright transfer agreement (akan disediakan setelah artikel diterima).',
            'category' => 'Submission',
            'sort_order' => 3
        ],
        [
            'question' => 'Berapa lama proses review artikel?',
            'answer' => 'Proses review di IamJOS rata-rata memerlukan waktu: 1) Initial review oleh editor: 1-2 minggu, 2) Peer review: 4-8 minggu, 3) Revisi penulis: 2-4 minggu, 4) Final decision: 1-2 minggu. Total waktu dari submission hingga keputusan final sekitar 8-16 minggu, tergantung kompleksitas artikel dan responsivitas reviewer.',
            'category' => 'Peer Review',
            'sort_order' => 4
        ],
        [
            'question' => 'Bagaimana sistem deteksi plagiarisme bekerja?',
            'answer' => 'IamJOS menggunakan AI-powered plagiarism detection yang: 1) Secara otomatis memeriksa similarity saat upload manuscript, 2) Membandingkan dengan database 50+ juta artikel ilmiah, 3) Memberikan similarity report yang detail, 4) Terintegrasi dengan Crossref dan Turnitin, 5) Memberikan notifikasi real-time kepada editor jika ditemukan similarity tinggi (>25%).',
            'category' => 'Deteksi Plagiarisme',
            'sort_order' => 5
        ],
        [
            'question' => 'Apa format sitasi yang digunakan?',
            'answer' => 'IamJOS mendukung berbagai format sitasi standard: 1) APA Style (American Psychological Association), 2) MLA Style (Modern Language Association), 3) Chicago Style, 4) IEEE Style, 5) Vancouver Style untuk medical journals, 6) Harvard Style. Sistem akan otomatis memformat sitasi sesuai template jurnal yang dipilih.',
            'category' => 'Sitasi & Format',
            'sort_order' => 6
        ],
        [
            'question' => 'Bagaimana cara menjadi reviewer?',
            'answer' => 'Untuk menjadi reviewer: 1) Daftar akun dengan peran "Reviewer", 2) Lengkapi profil akademik dengan detail expertise dan publikasi, 3) Upload CV dan daftar publikasi, 4) Tunggu verifikasi dari editor, 5) Setelah diverifikasi, Anda akan menerima invitation untuk review artikel sesuai bidang keahlian.',
            'category' => 'Reviewer',
            'sort_order' => 7
        ],
        [
            'question' => 'Apakah ada biaya untuk publish artikel?',
            'answer' => 'Kebijakan biaya publikasi di IamJOS: 1) Submission fee: GRATIS untuk semua penulis, 2) Processing fee: Bervariasi per jurnal (Rp 500.000 - Rp 2.000.000), 3) Open access fee: Opsional (Rp 1.000.000 untuk akses terbuka), 4) Waiver tersedia untuk penulis dari negara berkembang, 5) Institutional membership dapat mengurangi biaya hingga 50%.',
            'category' => 'Biaya Publikasi',
            'sort_order' => 8
        ],
        [
            'question' => 'Bagaimana cara tracking status artikel?',
            'answer' => 'Untuk tracking status artikel: 1) Login ke dashboard IamJOS, 2) Klik "My Submissions" di menu utama, 3) Lihat status real-time: Submitted, Under Review, Revision Required, Accepted, atau Rejected, 4) Dapatkan notifikasi email otomatis untuk setiap perubahan status, 5) Akses review comments dan revision timeline di dashboard.',
            'category' => 'Tracking Status',
            'sort_order' => 9
        ],
        [
            'question' => 'Apa yang harus dilakukan jika artikel ditolak?',
            'answer' => 'Jika artikel ditolak: 1) Baca dengan teliti feedback dari editor dan reviewer, 2) Evaluasi apakah revisi substantial diperlukan, 3) Lakukan revisi sesuai saran reviewer, 4) Anda dapat resubmit sebagai artikel baru setelah revisi major, 5) Pertimbangkan untuk submit ke jurnal lain yang lebih sesuai dengan scope artikel, 6) Hubungi editor jika ada pertanyaan tentang keputusan.',
            'category' => 'Rejection & Appeal',
            'sort_order' => 10
        ],
        [
            'question' => 'Bagaimana cara mengakses artikel yang sudah dipublikasi?',
            'answer' => 'Untuk mengakses artikel yang dipublikasi: 1) Kunjungi homepage jurnal di IamJOS portal, 2) Browse by issue atau search by keyword/author, 3) Artikel open access dapat diakses gratis oleh siapa saja, 4) Artikel subscription memerlukan akses institusi atau personal subscription, 5) Penulis dapat share free access link untuk artikel mereka selama 30 hari setelah publikasi.',
            'category' => 'Akses Publikasi',
            'sort_order' => 11
        ],
        [
            'question' => 'Bagaimana sistem keamanan data di IamJOS?',
            'answer' => 'IamJOS menggunakan security measures terbaru: 1) Two-factor authentication (2FA) untuk semua akun, 2) Data encryption dengan SSL 256-bit, 3) Regular backup otomatis setiap 6 jam, 4) GDPR compliant untuk data protection, 5) Access control berbasis role (Author, Reviewer, Editor), 6) Audit trail untuk semua aktivitas sistem, 7) Secure file storage dengan virus scanning otomatis.',
            'category' => 'Keamanan Data',
            'sort_order' => 12
        ]
    ];
    
    $stmt = $db->prepare("INSERT INTO faqs (question, answer, order_index, status, created_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))");
    
    foreach ($journalFAQs as $faq) {
        $stmt->execute([
            $faq['question'],
            $faq['answer'],
            $faq['sort_order'],
            'active',
            1 // created_by admin user
        ]);
        
        echo "✅ Created FAQ: {$faq['question']}\n";
    }
    
    echo "\n📊 Summary:\n";
    $result = $db->query("SELECT COUNT(*) as count FROM faqs");
    $count = $result->fetch(PDO::FETCH_ASSOC);
    echo "Total FAQs: {$count['count']}\n";
    
    // Show summary only since we don't have category column
    echo "\nTotal FAQs created successfully!\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>