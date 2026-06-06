<?php
// Seed journal-related pages with guidelines and policies
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Clear existing pages first (optional)
    $db->exec("DELETE FROM posts WHERE type = 'page'");
    
    $journalPages = [
        [
            'title' => 'Author Guidelines - Panduan untuk Penulis',
            'slug' => 'author-guidelines',
            'content' => '<h1>Panduan untuk Penulis IamJOS</h1>
            
            <p>Selamat datang di IamJOS (Integrated Management of Journal System). Panduan ini akan membantu Anda mempersiapkan dan mengirimkan manuscript dengan benar.</p>
            
            <h2>1. Persiapan Manuscript</h2>
            
            <h3>Format Umum</h3>
            <ul>
                <li><strong>Font:</strong> Times New Roman 12pt</li>
                <li><strong>Spacing:</strong> Double space</li>
                <li><strong>Margins:</strong> 2.5 cm di semua sisi</li>
                <li><strong>Page numbering:</strong> Bottom center</li>
                <li><strong>Line numbering:</strong> Continuous</li>
            </ul>
            
            <h3>Struktur Artikel</h3>
            <ol>
                <li><strong>Title Page</strong> - Judul, penulis, afiliasi (file terpisah)</li>
                <li><strong>Abstract</strong> - Maksimal 250 kata</li>
                <li><strong>Keywords</strong> - 3-5 kata kunci</li>
                <li><strong>Introduction</strong> - Latar belakang dan tujuan penelitian</li>
                <li><strong>Methods</strong> - Metodologi penelitian yang detail</li>
                <li><strong>Results</strong> - Hasil penelitian dengan data pendukung</li>
                <li><strong>Discussion</strong> - Pembahasan dan interpretasi hasil</li>
                <li><strong>Conclusion</strong> - Kesimpulan dan implikasi</li>
                <li><strong>References</strong> - Daftar pustaka (APA Style)</li>
            </ol>
            
            <h2>2. Submission Process</h2>
            
            <h3>Dokumen yang Diperlukan</h3>
            <ul>
                <li><strong>Main Manuscript</strong> - Tanpa identitas penulis (blind review)</li>
                <li><strong>Title Page</strong> - Informasi lengkap semua penulis</li>
                <li><strong>Cover Letter</strong> - Surat pengantar untuk editor</li>
                <li><strong>Supplementary Materials</strong> - Data, gambar, video (opsional)</li>
            </ul>
            
            <h3>Langkah Submission</h3>
            <ol>
                <li>Registrasi akun di IamJOS portal</li>
                <li>Pilih jurnal yang sesuai dengan bidang penelitian</li>
                <li>Upload semua dokumen yang diperlukan</li>
                <li>Lengkapi metadata artikel</li>
                <li>Review dan submit</li>
            </ol>
            
            <h2>3. Ethical Guidelines</h2>
            
            <ul>
                <li><strong>Originality:</strong> Artikel harus original dan belum dipublikasikan</li>
                <li><strong>Plagiarism:</strong> Similarity maksimal 20%</li>
                <li><strong>Multiple submission:</strong> Tidak diperbolehkan</li>
                <li><strong>Authorship:</strong> Hanya kontributor substantif</li>
                <li><strong>Conflict of interest:</strong> Wajib dilaporkan</li>
            </ul>
            
            <p>Untuk pertanyaan lebih lanjut, silakan hubungi editorial office melalui sistem IamJOS.</p>',
        ],
        
        [
            'title' => 'Peer Review Policy - Kebijakan Review',
            'slug' => 'peer-review-policy',
            'content' => '<h1>Kebijakan Peer Review IamJOS</h1>
            
            <p>IamJOS menerapkan sistem peer review yang ketat untuk menjaga kualitas publikasi ilmiah.</p>
            
            <h2>1. Proses Review</h2>
            
            <h3>Double-Blind Review</h3>
            <p>IamJOS menggunakan sistem double-blind review dimana:</p>
            <ul>
                <li>Identitas penulis tidak diketahui oleh reviewer</li>
                <li>Identitas reviewer tidak diketahui oleh penulis</li>
                <li>Editor mengelola komunikasi antara penulis dan reviewer</li>
            </ul>
            
            <h3>Timeline Review</h3>
            <ul>
                <li><strong>Initial screening:</strong> 1-2 minggu</li>
                <li><strong>Reviewer assignment:</strong> 1 minggu</li>
                <li><strong>Peer review:</strong> 4-6 minggu</li>
                <li><strong>Editor decision:</strong> 1-2 minggu</li>
                <li><strong>Author revision:</strong> 2-4 minggu</li>
            </ul>
            
            <h2>2. Kriteria Review</h2>
            
            <h3>Reviewer akan mengevaluasi:</h3>
            <ul>
                <li><strong>Originalitas:</strong> Kontribusi baru terhadap ilmu pengetahuan</li>
                <li><strong>Metodologi:</strong> Kesesuaian dan ketepatan metode penelitian</li>
                <li><strong>Validitas:</strong> Keakuratan data dan analisis</li>
                <li><strong>Clarity:</strong> Kejelasan penulisan dan presentasi</li>
                <li><strong>Significance:</strong> Dampak dan implikasi penelitian</li>
                <li><strong>Ethics:</strong> Kepatuhan terhadap etika penelitian</li>
            </ul>
            
            <h3>Possible Decisions:</h3>
            <ul>
                <li><strong>Accept:</strong> Artikel diterima tanpa revisi</li>
                <li><strong>Minor revision:</strong> Revisi kecil diperlukan</li>
                <li><strong>Major revision:</strong> Revisi substantial diperlukan</li>
                <li><strong>Reject:</strong> Artikel ditolak</li>
            </ul>
            
            <h2>3. Reviewer Guidelines</h2>
            
            <h3>Kualifikasi Reviewer</h3>
            <ul>
                <li>PhD atau equivalent dalam bidang terkait</li>
                <li>Minimal 3 publikasi dalam 5 tahun terakhir</li>
                <li>Expertise yang relevan dengan topik manuscript</li>
                <li>Tidak ada conflict of interest</li>
            </ul>
            
            <h3>Tanggung Jawab Reviewer</h3>
            <ul>
                <li>Memberikan review yang konstruktif dan objektif</li>
                <li>Menjaga kerahasiaan manuscript</li>
                <li>Menyelesaikan review dalam timeline yang ditentukan</li>
                <li>Melaporkan dugaan misconduct kepada editor</li>
            </ul>
            
            <p>IamJOS berkomitmen untuk menjaga integritas proses review dan publikasi ilmiah.</p>',
        ],
        
        [
            'title' => 'Open Access Policy - Kebijakan Akses Terbuka',
            'slug' => 'open-access-policy',
            'content' => '<h1>Kebijakan Open Access IamJOS</h1>
            
            <p>IamJOS mendukung gerakan open access untuk memperluas distribusi knowledge dan meningkatkan impact penelitian.</p>
            
            <h2>1. Definisi Open Access</h2>
            
            <p>Open Access adalah praktik penyediaan akses gratis dan tidak terbatas terhadap literature ilmiah melalui internet, yang memungkinkan pengguna untuk:</p>
            <ul>
                <li>Membaca dan mengunduh artikel secara gratis</li>
                <li>Menyimpan dan mencetak untuk penggunaan personal</li>
                <li>Mencari dan mengutip konten dengan proper attribution</li>
                <li>Menggunakan untuk tujuan pendidikan dan penelitian</li>
            </ul>
            
            <h2>2. Model Open Access</h2>
            
            <h3>Gold Open Access</h3>
            <ul>
                <li>Artikel tersedia gratis di website jurnal</li>
                <li>Penulis membayar Article Processing Charge (APC)</li>
                <li>Artikel dapat diakses oleh siapa saja tanpa subscription</li>
                <li>Indexing di DOAJ (Directory of Open Access Journals)</li>
            </ul>
            
            <h3>Hybrid Model</h3>
            <ul>
                <li>Subscription journal dengan opsi open access per artikel</li>
                <li>Penulis dapat memilih open access dengan membayar fee</li>
                <li>Artikel non-open access hanya untuk subscriber</li>
            </ul>
            
            <h2>3. Lisensi Creative Commons</h2>
            
            <p>IamJOS menggunakan lisensi Creative Commons untuk artikel open access:</p>
            
            <h3>CC BY (Attribution)</h3>
            <ul>
                <li>Bebas menggunakan, mendistribusi, dan memodifikasi</li>
                <li>Wajib menyertakan attribution kepada penulis original</li>
                <li>Dapat digunakan untuk tujuan komersial</li>
            </ul>
            
            <h3>CC BY-NC (Attribution-NonCommercial)</h3>
            <ul>
                <li>Sama dengan CC BY tetapi tidak untuk tujuan komersial</li>
                <li>Cocok untuk penelitian akademik dan pendidikan</li>
            </ul>
            
            <h2>4. Benefits Open Access</h2>
            
            <h3>Untuk Penulis:</h3>
            <ul>
                <li>Increased visibility dan citation rate</li>
                <li>Global accessibility tanpa paywall</li>
                <li>Compliance dengan funder mandate</li>
                <li>Faster knowledge dissemination</li>
            </ul>
            
            <h3>Untuk Institusi:</h3>
            <ul>
                <li>Reduced subscription cost</li>
                <li>Enhanced institutional reputation</li>
                <li>Support untuk research transparency</li>
            </ul>
            
            <h3>Untuk Society:</h3>
            <ul>
                <li>Democratic access to knowledge</li>
                <li>Accelerated innovation dan discovery</li>
                <li>Support untuk developing countries</li>
            </ul>
            
            <h2>5. Article Processing Charges (APC)</h2>
            
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <tr>
                    <th>Journal Type</th>
                    <th>APC (IDR)</th>
                    <th>APC (USD)</th>
                </tr>
                <tr>
                    <td>Premium Journals</td>
                    <td>Rp 2.000.000</td>
                    <td>$130</td>
                </tr>
                <tr>
                    <td>Standard Journals</td>
                    <td>Rp 1.500.000</td>
                    <td>$100</td>
                </tr>
                <tr>
                    <td>Emerging Journals</td>
                    <td>Rp 1.000.000</td>
                    <td>$65</td>
                </tr>
            </table>
            
            <h3>Waiver Program</h3>
            <p>APC waiver tersedia untuk:</p>
            <ul>
                <li>Authors from low-income countries</li>
                <li>Student researchers (dengan verifikasi)</li>
                <li>Institutional members dengan discount program</li>
                <li>Special issue contributions</li>
            </ul>
            
            <p>Untuk informasi lebih detail tentang open access, silakan hubungi tim editorial IamJOS.</p>',
        ],
        
        [
            'title' => 'About IamJOS - Tentang Sistem IamJOS',
            'slug' => 'about-iamjos',
            'content' => '<h1>Tentang IamJOS</h1>
            
            <h2>Integrated Management of Journal System</h2>
            
            <p>IamJOS (Integrated Management of Journal System) adalah platform modern untuk manajemen jurnal ilmiah yang menggantikan sistem Open Journal System (OJS) dengan teknologi dan fitur-fitur terdepan.</p>
            
            <h2>Visi & Misi</h2>
            
            <h3>Visi</h3>
            <p>Menjadi platform jurnal ilmiah terdepan yang memfasilitasi publikasi berkualitas tinggi dan aksesibilitas knowledge global.</p>
            
            <h3>Misi</h3>
            <ul>
                <li>Menyediakan sistem manajemen jurnal yang user-friendly dan efficient</li>
                <li>Mendukung open access untuk demokratisasi pengetahuan</li>
                <li>Menerapkan teknologi AI untuk meningkatkan quality control</li>
                <li>Memfasilitasi kolaborasi global antara peneliti dan institusi</li>
                <li>Menjaga integritas dan etika publikasi ilmiah</li>
            </ul>
            
            <h2>Fitur Unggulan</h2>
            
            <h3>🤖 AI-Powered Features</h3>
            <ul>
                <li><strong>Smart Plagiarism Detection:</strong> Deteksi similarity real-time dengan database 50+ juta artikel</li>
                <li><strong>Auto Reviewer Matching:</strong> Pencocokan reviewer berdasarkan expertise dan workload</li>
                <li><strong>Quality Score:</strong> Penilaian otomatis kualitas manuscript</li>
                <li><strong>Citation Prediction:</strong> Prediksi potential impact berdasarkan content analysis</li>
            </ul>
            
            <h3>📊 Advanced Analytics</h3>
            <ul>
                <li><strong>Editorial Dashboard:</strong> Real-time metrics untuk editor</li>
                <li><strong>Impact Analytics:</strong> Tracking citation dan download metrics</li>
                <li><strong>Author Performance:</strong> Portfolio tracking untuk researchers</li>
                <li><strong>Journal Statistics:</strong> Comprehensive reporting untuk publisher</li>
            </ul>
            
            <h3>🔒 Security & Compliance</h3>
            <ul>
                <li><strong>GDPR Compliant:</strong> Full data protection compliance</li>
                <li><strong>Two-Factor Authentication:</strong> Enhanced security untuk semua akun</li>
                <li><strong>Blockchain Verification:</strong> Immutable record untuk published articles</li>
                <li><strong>Audit Trail:</strong> Complete logging untuk semua system activities</li>
            </ul>
            
            <h3>🌐 Global Integration</h3>
            <ul>
                <li><strong>Crossref Integration:</strong> Automatic DOI registration</li>
                <li><strong>ORCID Support:</strong> Author identification system</li>
                <li><strong>Indexing Support:</strong> Automated submission ke major databases</li>
                <li><strong>Multi-language:</strong> Support untuk 20+ languages</li>
            </ul>
            
            <h2>Teknologi</h2>
            
            <h3>Infrastructure</h3>
            <ul>
                <li><strong>Cloud Native:</strong> AWS/Azure cloud infrastructure</li>
                <li><strong>Microservices:</strong> Scalable architecture</li>
                <li><strong>API-First:</strong> RESTful API untuk integration</li>
                <li><strong>Mobile Ready:</strong> Responsive design + native apps</li>
            </ul>
            
            <h3>Performance</h3>
            <ul>
                <li><strong>Page Load Time:</strong> < 2 seconds</li>
                <li><strong>Uptime:</strong> 99.9% availability SLA</li>
                <li><strong>Scalability:</strong> Auto-scaling untuk traffic spikes</li>
                <li><strong>Backup:</strong> Real-time replication + daily backups</li>
            </ul>
            
            <h2>Partnership & Network</h2>
            
            <ul>
                <li><strong>Academic Institutions:</strong> 500+ universities worldwide</li>
                <li><strong>Publishers:</strong> 50+ academic publishers</li>
                <li><strong>Indexing Partners:</strong> Scopus, Web of Science, DOAJ, Google Scholar</li>
                <li><strong>Technology Partners:</strong> Crossref, ORCID, Publons, Altmetric</li>
            </ul>
            
            <h2>Support & Community</h2>
            
            <h3>24/7 Support</h3>
            <ul>
                <li><strong>Help Center:</strong> Comprehensive documentation</li>
                <li><strong>Live Chat:</strong> Real-time technical support</li>
                <li><strong>Training Programs:</strong> Webinar dan workshop reguler</li>
                <li><strong>Community Forum:</strong> Peer-to-peer knowledge sharing</li>
            </ul>
            
            <h3>Contact Information</h3>
            <ul>
                <li><strong>Email:</strong> support@iamjos.org</li>
                <li><strong>Phone:</strong> +62-21-1234-5678</li>
                <li><strong>Address:</strong> Jakarta, Indonesia</li>
                <li><strong>Website:</strong> https://iamjos.org</li>
            </ul>
            
            <p>Bergabunglah dengan ribuan researcher dan publisher yang telah mempercayai IamJOS untuk publikasi ilmiah berkualitas tinggi.</p>',
        ]
    ];
    
    // Get user_id for pages (assuming admin user)
    $userResult = $db->query("SELECT id FROM users WHERE email = 'admin@cms.local' LIMIT 1");
    $user = $userResult->fetch(PDO::FETCH_ASSOC);
    $userId = $user ? $user['id'] : 1;
    
    $stmt = $db->prepare("INSERT INTO posts (type, title, slug, content, status, author_id, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))");
    
    foreach ($journalPages as $page) {
        $stmt->execute([
            'page',
            $page['title'],
            $page['slug'], 
            $page['content'],
            'published',
            $userId
        ]);
        
        echo "✅ Created page: {$page['title']}\n";
    }
    
    echo "\n📊 Summary:\n";
    $result = $db->query("SELECT COUNT(*) as count FROM posts WHERE type = 'page'");
    $count = $result->fetch(PDO::FETCH_ASSOC);
    echo "Total pages: {$count['count']}\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>