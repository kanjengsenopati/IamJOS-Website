<?php
// Seed journal-related posts with rich content
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Clear existing posts first (optional)
    $db->exec("DELETE FROM posts WHERE type = 'post'");
    $db->exec("DELETE FROM post_tag");
    $db->exec("DELETE FROM post_category");
    
    $journalPosts = [
        [
            'title' => 'Selamat Datang di IamJOS - Integrated Management of Journal System',
            'slug' => 'selamat-datang-di-iamjos',
            'excerpt' => 'Pengenalan sistem manajemen jurnal terintegrasi IamJOS yang menggantikan Open Journal System dengan fitur-fitur modern dan user-friendly.',
            'content' => '<h2>Tentang IamJOS</h2>
            <p>IamJOS (Integrated Management of Journal System) adalah sistem manajemen jurnal ilmiah modern yang dirancang khusus untuk memudahkan pengelolaan publikasi akademik. Sistem ini menggantikan Open Journal System (OJS) dengan interface yang lebih modern dan fitur-fitur canggih.</p>
            
            <h3>Fitur Utama IamJOS:</h3>
            <ul>
                <li><strong>Dashboard Editor Modern</strong> - Interface yang intuitif untuk editor jurnal</li>
                <li><strong>Sistem Peer Review Otomatis</strong> - Manajemen reviewer dan timeline review</li>
                <li><strong>Submission Management</strong> - Proses submit naskah yang mudah</li>
                <li><strong>Multi-language Support</strong> - Mendukung bahasa Indonesia dan Inggris</li>
                <li><strong>Citation Management</strong> - Integrasi dengan format sitasi standard</li>
                <li><strong>Analytics & Reports</strong> - Laporan statistik jurnal yang komprehensif</li>
            </ul>
            
            <p>Bergabunglah dengan komunitas peneliti yang menggunakan IamJOS untuk publikasi jurnal berkualitas tinggi.</p>',
            'category_id' => 8, // Berita Jurnal
            'tags' => [17, 22] // IamJOS System, Journal Management
        ],
        
        [
            'title' => 'Call for Papers: Edisi Khusus Teknologi Pendidikan 2026',
            'slug' => 'call-for-papers-teknologi-pendidikan-2026',
            'excerpt' => 'Kami mengundang para peneliti untuk mengirimkan paper mereka untuk edisi khusus tentang teknologi pendidikan yang akan terbit pada semester kedua 2026.',
            'content' => '<h2>Call for Papers - Edisi Khusus</h2>
            <p><strong>Tema:</strong> "Inovasi Teknologi Pendidikan di Era Digital"</p>
            
            <h3>Topik yang Diundang:</h3>
            <ul>
                <li>Artificial Intelligence dalam pendidikan</li>
                <li>Virtual Reality dan Augmented Reality untuk pembelajaran</li>
                <li>Learning Management System (LMS) terbaru</li>
                <li>Mobile learning dan microlearning</li>
                <li>Gamification dalam pendidikan</li>
                <li>Big Data dan Learning Analytics</li>
            </ul>
            
            <h3>Timeline Penting:</h3>
            <ul>
                <li><strong>Deadline Submission:</strong> 15 Agustus 2026</li>
                <li><strong>Notifikasi Review:</strong> 30 September 2026</li>
                <li><strong>Revisi Final:</strong> 15 Oktober 2026</li>
                <li><strong>Publikasi:</strong> 1 November 2026</li>
            </ul>
            
            <p>Semua naskah harus dikirim melalui sistem IamJOS dengan mengikuti template yang telah disediakan.</p>',
            'category_id' => 10, // Call for Papers
            'tags' => [11, 15, 16] // Submission, Research, Academic
        ],
        
        [
            'title' => 'Panduan Lengkap Submission untuk Penulis Baru',
            'slug' => 'panduan-submission-penulis-baru',
            'excerpt' => 'Tutorial step-by-step untuk penulis yang baru pertama kali menggunakan IamJOS dalam mengirimkan manuscript mereka.',
            'content' => '<h2>Panduan Submission IamJOS</h2>
            <p>Selamat datang penulis baru! Panduan ini akan membantu Anda mengirimkan manuscript pertama melalui sistem IamJOS.</p>
            
            <h3>Step 1: Registrasi Akun</h3>
            <ol>
                <li>Klik "Register" di halaman utama IamJOS</li>
                <li>Isi data pribadi dan afiliasi institusi</li>
                <li>Verifikasi email yang dikirimkan sistem</li>
                <li>Login dengan akun baru Anda</li>
            </ol>
            
            <h3>Step 2: Persiapan Dokumen</h3>
            <ul>
                <li><strong>Main Manuscript</strong> - File .docx atau .pdf (tanpa identitas penulis)</li>
                <li><strong>Title Page</strong> - Halaman terpisah dengan identitas penulis</li>
                <li><strong>Cover Letter</strong> - Surat pengantar untuk editor</li>
                <li><strong>Supplementary Files</strong> - Data pendukung (opsional)</li>
            </ul>
            
            <h3>Step 3: Proses Submit</h3>
            <ol>
                <li>Masuk ke dashboard dan pilih "New Submission"</li>
                <li>Pilih section/kategori artikel</li>
                <li>Upload semua file yang diperlukan</li>
                <li>Isi metadata artikel (judul, abstrak, keyword)</li>
                <li>Review dan submit</li>
            </ol>
            
            <p><strong>Tips:</strong> Pastikan mengikuti template dan guidelines yang telah disediakan untuk mempercepat proses review.</p>',
            'category_id' => 11, // Panduan Penulis
            'tags' => [11, 18, 23] // Submission, Guidelines, Author Guidelines
        ],
        
        [
            'title' => 'Update IamJOS v2.5: Fitur AI-Powered Plagiarism Detection',
            'slug' => 'update-iamjos-v25-ai-plagiarism-detection',
            'excerpt' => 'Rilis terbaru IamJOS v2.5 menghadirkan fitur deteksi plagiarisme bertenaga AI yang dapat menganalisis keaslian manuscript secara real-time.',
            'content' => '<h2>IamJOS v2.5 - Major Update</h2>
            <p>Kami dengan bangga mengumumkan peluncuran IamJOS v2.5 dengan fitur-fitur revolusioner yang akan mengubah cara pengelolaan jurnal ilmiah.</p>
            
            <h3>🆕 Fitur Baru:</h3>
            
            <h4>1. AI-Powered Plagiarism Detection</h4>
            <ul>
                <li>Deteksi plagiarisme real-time saat upload manuscript</li>
                <li>Database referensi 50+ juta artikel ilmiah</li>
                <li>Similarity report yang detail dan akurat</li>
                <li>Integrasi dengan Crossref dan Turnitin</li>
            </ul>
            
            <h4>2. Smart Reviewer Matching</h4>
            <ul>
                <li>AI matching berdasarkan expertise dan riwayat review</li>
                <li>Automatic workload balancing</li>
                <li>Conflict of interest detection</li>
            </ul>
            
            <h4>3. Enhanced Mobile App</h4>
            <ul>
                <li>Notifikasi push untuk editor dan reviewer</li>
                <li>Mobile review interface yang responsif</li>
                <li>Offline reading mode</li>
            </ul>
            
            <h3>🔧 Perbaikan:</h3>
            <ul>
                <li>Performance boost 40% lebih cepat</li>
                <li>Security enhancement dengan 2FA</li>
                <li>Bug fixes pada sistem citation</li>
                <li>UI/UX improvement berdasarkan user feedback</li>
            </ul>
            
            <p><strong>Rollout:</strong> Update akan dilakukan bertahap mulai 10 Juni 2026. Tidak ada downtime yang diperlukan.</p>',
            'category_id' => 13, // Update Sistem
            'tags' => [17, 20, 22] // IamJOS System, Plagiarism, Journal Management
        ],
        
        [
            'title' => 'Kebijakan Editorial: Standar Etika Publikasi Ilmiah',
            'slug' => 'kebijakan-editorial-etika-publikasi',
            'excerpt' => 'Panduan komprehensif mengenai standar etika publikasi yang harus dipatuhi oleh semua penulis, reviewer, dan editor dalam sistem IamJOS.',
            'content' => '<h2>Kebijakan Etika Publikasi IamJOS</h2>
            <p>IamJOS berkomitmen untuk menjaga integritas publikasi ilmiah dengan menerapkan standar etika tertinggi sesuai dengan COPE (Committee on Publication Ethics).</p>
            
            <h3>Tanggung Jawab Penulis</h3>
            <ul>
                <li><strong>Orisinalitas:</strong> Karya yang disubmit harus original dan belum dipublikasikan</li>
                <li><strong>Authorship:</strong> Hanya kontributor substantif yang dicantumkan sebagai penulis</li>
                <li><strong>Data Integrity:</strong> Data penelitian harus akurat dan dapat diverifikasi</li>
                <li><strong>Citation:</strong> Wajib mengutip sumber dengan benar dan lengkap</li>
                <li><strong>Conflict of Interest:</strong> Wajib melaporkan konflik kepentingan yang ada</li>
            </ul>
            
            <h3>Tanggung Jawab Reviewer</h3>
            <ul>
                <li><strong>Confidentiality:</strong> Menjaga kerahasiaan manuscript yang di-review</li>
                <li><strong>Impartiality:</strong> Review yang objektif dan konstruktif</li>
                <li><strong>Timeliness:</strong> Memberikan review dalam timeline yang ditentukan</li>
                <li><strong>Expertise:</strong> Hanya mereview dalam bidang keahlian</li>
            </ul>
            
            <h3>Tanggung Jawab Editor</h3>
            <ul>
                <li><strong>Fair Review:</strong> Memastikan proses review yang adil dan transparan</li>
                <li><strong>Editorial Independence:</strong> Keputusan editorial bebas dari kepentingan komersial</li>
                <li><strong>Quality Control:</strong> Menjaga kualitas publikasi jurnal</li>
                <li><strong>Misconduct Handling:</strong> Menangani dugaan misconduct dengan tepat</li>
            </ul>
            
            <h3>Sanksi Pelanggaran</h3>
            <p>Pelanggaran terhadap etika publikasi dapat mengakibatkan:</p>
            <ul>
                <li>Penolakan manuscript</li>
                <li>Retraksi artikel yang telah dipublikasi</li>
                <li>Pelarangan submit di masa depan</li>
                <li>Laporan ke institusi penulis</li>
            </ul>',
            'category_id' => 14, // Kebijakan Editorial
            'tags' => [12, 18, 16] // Editorial, Guidelines, Academic
        ]
    ];
    
    // Get user_id for posts (assuming admin user)
    $userResult = $db->query("SELECT id FROM users WHERE email = 'admin@cms.local' LIMIT 1");
    $user = $userResult->fetch(PDO::FETCH_ASSOC);
    $userId = $user ? $user['id'] : 1;
    
    $postStmt = $db->prepare("INSERT INTO posts (type, title, slug, content, status, author_id, meta_description, published_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))");
    $categoryStmt = $db->prepare("INSERT INTO post_category (post_id, category_id) VALUES (?, ?)");
    $tagStmt = $db->prepare("INSERT INTO post_tag (post_id, tag_id) VALUES (?, ?)");
    
    foreach ($journalPosts as $post) {
        $postStmt->execute([
            'post',
            $post['title'],
            $post['slug'], 
            $post['content'],
            'published',
            $userId,
            $post['excerpt']
        ]);
        
        $postId = $db->lastInsertId();
        
        // Add category relationship
        $categoryStmt->execute([$postId, $post['category_id']]);
        
        // Add tags
        foreach ($post['tags'] as $tagId) {
            $tagStmt->execute([$postId, $tagId]);
        }
        
        echo "✅ Created post: {$post['title']}\n";
    }
    
    echo "\n📊 Summary:\n";
    $result = $db->query("SELECT COUNT(*) as count FROM posts WHERE type = 'post'");
    $count = $result->fetch(PDO::FETCH_ASSOC);
    echo "Total posts: {$count['count']}\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>