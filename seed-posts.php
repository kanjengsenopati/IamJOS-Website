<?php
// Seed demo news posts for portal
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Get admin user ID
    $stmt = $db->query("SELECT id FROM users WHERE email = 'admin@cms.local' LIMIT 1");
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    $adminId = $admin['id'];
    
    $posts = [
        [
            'title' => 'Pemerintah Luncurkan Program Digitalisasi UMKM Nasional 2027',
            'slug' => 'pemerintah-luncurkan-program-digitalisasi-umkm-nasional-2027',
            'content' => '<div class="content-article"><p><strong>Jakarta</strong> - Pemerintah Indonesia secara resmi meluncurkan program digitalisasi UMKM nasional yang bertujuan untuk meningkatkan daya saing ekonomi digital Tanah Air di tahun 2027.</p><p>Program ini akan memberikan bantuan pelatihan dan akses teknologi kepada lebih dari 100.000 UMKM di seluruh Indonesia melalui platform digital terpadu.</p><p>"Digitalisasi UMKM adalah kunci untuk meningkatkan perekonomian nasional," ujar Menteri Koperasi dan UKM dalam konferensi pers hari ini.</p><p>Program ini mencakup:</p><ul><li>Pelatihan digital marketing</li><li>Pembangunan website dan toko online</li><li>Akses ke platform pembayaran digital</li><li>Mentoring bisnis berkelanjutan</li></ul></div>',
            'status' => 'published',
            'type' => 'post'
        ],
        [
            'title' => 'Indonesia Raih Prestasi Gemilang di Kompetisi Teknologi Internasional',
            'slug' => 'indonesia-raih-prestasi-gemilang-kompetisi-teknologi-internasional',
            'content' => '<div class="content-article"><p><strong>Singapura</strong> - Tim mahasiswa dari berbagai universitas Indonesia berhasil meraih juara pertama dalam kompetisi teknologi internasional Asia Tech Challenge 2026 yang diselenggarakan di Singapura.</p><p>Kompetisi yang diikuti 50 tim dari 15 negara Asia ini menguji kemampuan peserta dalam mengembangkan solusi teknologi untuk smart city.</p><p>Tim Indonesia yang terdiri dari mahasiswa ITB, UI, dan ITS berhasil mengembangkan platform IoT untuk manajemen sampah pintar yang mendapat apresiasi tinggi dari juri internasional.</p></div>',
            'status' => 'published',
            'type' => 'post'
        ],
        [
            'title' => 'Breakthrough: Vaksin COVID-19 Varian Terbaru Mulai Didistribusi',
            'slug' => 'vaksin-covid-19-varian-terbaru-mulai-didistribusi',
            'content' => '<div class="content-article"><p><strong>Jakarta</strong> - Kementerian Kesehatan mengumumkan akan memulai distribusi vaksin COVID-19 varian terbaru mulai bulan depan untuk mengantisipasi gelombang baru pandemi.</p><p>Vaksin generasi ketiga ini telah melalui uji klinis fase III dan terbukti efektif melawan varian terbaru virus corona dengan tingkat efektivitas 95%.</p><p>"Vaksin ini akan diprioritaskan untuk kelompok rentan seperti lansia dan petugas kesehatan," kata Direktur Jenderal Pencegahan dan Pengendalian Penyakit.</p></div>',
            'status' => 'published', 
            'type' => 'post'
        ],
        [
            'title' => 'BREAKING: Timnas Indonesia Lolos ke Semifinal Piala Asia 2027',
            'slug' => 'timnas-indonesia-lolos-semifinal-piala-asia-2027',
            'content' => '<div class="content-article"><p><strong>Doha, Qatar</strong> - Timnas Indonesia berhasil mengalahkan Thailand dengan skor dramatis 2-1 dan melaju ke semifinal Piala Asia untuk pertama kalinya dalam sejarah sepak bola Indonesia.</p><p>Gol kemenangan dicetak pada menit ke-89 oleh striker andalan yang memanfaatkan umpan silang sempurna dari sayap kanan.</p><p>Keberhasilan ini memecahkan rekor sejarah dan memberikan harapan besar bagi sepak bola Indonesia di kompetisi internasional.</p></div>',
            'status' => 'published',
            'type' => 'post'
        ],
        [
            'title' => 'Kebijakan Pajak Digital Baru Berlaku Januari 2027 untuk Perusahaan Asing',
            'slug' => 'kebijakan-pajak-digital-baru-berlaku-januari-2027',
            'content' => '<div class="content-article"><p><strong>Jakarta</strong> - Pemerintah akan menerapkan kebijakan pajak digital baru yang akan berlaku mulai Januari 2027 untuk perusahaan teknologi asing yang beroperasi di Indonesia.</p><p>Kebijakan ini merupakan bagian dari upaya pemerintah untuk meningkatkan penerimaan negara dari sektor digital yang terus berkembang pesat.</p><p>Tarif pajak ditetapkan sebesar 10% untuk layanan digital yang memiliki omzet di atas Rp 600 miliar per tahun di Indonesia.</p></div>',
            'status' => 'published',
            'type' => 'post'
        ]
    ];
    
    echo "🔄 Creating demo posts...\n\n";
    
    $insertStmt = $db->prepare("
        INSERT INTO posts (type, title, slug, content, status, author_id, published_at, created_at, updated_at) 
        VALUES (?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' days'), datetime('now'), datetime('now'))
    ");
    
    foreach ($posts as $index => $post) {
        $daysAgo = $index; // Recent posts first
        $insertStmt->execute([
            $post['type'],
            $post['title'], 
            $post['slug'],
            $post['content'],
            $post['status'],
            $adminId,
            $daysAgo
        ]);
        
        $postId = $db->lastInsertId();
        echo "✅ Created: {$post['title']} (ID: {$postId})\n";
    }
    
    echo "\n📊 Total posts created: " . count($posts) . "\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>