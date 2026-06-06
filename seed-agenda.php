<?php
// Seed agenda/events posts
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Get admin user ID
    $stmt = $db->query("SELECT id FROM users WHERE email = 'admin@cms.local' LIMIT 1");
    $admin = $stmt->fetch(PDO::FETCH_ASSOC);
    $adminId = $admin['id'];
    
    $agendas = [
        [
            'title' => 'Rapat Koordinasi Pembangunan Infrastruktur 2027',
            'slug' => 'rapat-koordinasi-pembangunan-infrastruktur-2027',
            'content' => '<div class="event-info"><h3>Detail Agenda</h3><ul><li><strong>Tanggal:</strong> 15 Januari 2027</li><li><strong>Waktu:</strong> 09:00 - 16:00 WIB</li><li><strong>Tempat:</strong> Gedung DPR RI, Jakarta</li><li><strong>Peserta:</strong> Menteri PUPR, Gubernur se-Indonesia, Kepala Daerah</li></ul><h3>Agenda Pembahasan</h3><p>Rapat koordinasi membahas rencana pembangunan infrastruktur nasional tahun 2027 meliputi:</p><ul><li>Pembangunan jalan tol trans-Sumatera</li><li>Pengembangan pelabuhan strategis</li><li>Modernisasi bandara regional</li><li>Infrastruktur digital 5G</li></ul></div>',
            'event_start_date' => '2027-01-15 09:00:00',
            'event_end_date' => '2027-01-15 16:00:00',
            'event_location' => 'Gedung DPR RI, Jakarta'
        ],
        [
            'title' => 'Seminar Nasional Ekonomi Digital Indonesia 2027',
            'slug' => 'seminar-nasional-ekonomi-digital-indonesia-2027',
            'content' => '<div class="event-info"><h3>Detail Agenda</h3><ul><li><strong>Tanggal:</strong> 22 Januari 2027</li><li><strong>Waktu:</strong> 08:00 - 17:00 WIB</li><li><strong>Tempat:</strong> Jakarta Convention Center</li><li><strong>Pembicara:</strong> CEO Tech Companies, Ekonom Ternama</li></ul><h3>Materi Seminar</h3><p>Seminar yang menghadirkan para ahli ekonomi digital untuk membahas:</p><ul><li>Strategi pengembangan startup Indonesia</li><li>Investasi teknologi financial</li><li>E-commerce dan marketplace</li><li>Cryptocurrency regulations</li></ul></div>',
            'event_start_date' => '2027-01-22 08:00:00',
            'event_end_date' => '2027-01-22 17:00:00',
            'event_location' => 'Jakarta Convention Center'
        ],
        [
            'title' => 'Workshop Digital Marketing untuk UMKM',
            'slug' => 'workshop-digital-marketing-untuk-umkm',
            'content' => '<div class="event-info"><h3>Detail Agenda</h3><ul><li><strong>Tanggal:</strong> 28 Januari 2027</li><li><strong>Waktu:</strong> 13:00 - 17:00 WIB</li><li><strong>Tempat:</strong> Online via Zoom</li><li><strong>Target:</strong> Pelaku UMKM seluruh Indonesia</li></ul><h3>Materi Workshop</h3><p>Workshop gratis untuk para pelaku UMKM tentang:</p><ul><li>Strategi pemasaran digital</li><li>Optimasi media sosial</li><li>Google Ads dan Facebook Ads</li><li>Analytics dan ROI measurement</li></ul><p><strong>Gratis untuk 1000 peserta pertama!</strong></p></div>',
            'event_start_date' => '2027-01-28 13:00:00',
            'event_end_date' => '2027-01-28 17:00:00',
            'event_location' => 'Online via Zoom'
        ]
    ];
    
    echo "📅 Creating agenda posts...\n\n";
    
    $insertStmt = $db->prepare("
        INSERT INTO posts (type, title, slug, content, status, author_id, event_start_date, event_end_date, event_location, published_at, created_at, updated_at) 
        VALUES ('post', ?, ?, ?, 'published', ?, ?, ?, ?, datetime('now'), datetime('now'), datetime('now'))
    ");
    
    foreach ($agendas as $agenda) {
        $insertStmt->execute([
            $agenda['title'],
            $agenda['slug'],
            $agenda['content'],
            $adminId,
            $agenda['event_start_date'],
            $agenda['event_end_date'],
            $agenda['event_location']
        ]);
        
        $postId = $db->lastInsertId();
        echo "✅ Created Agenda: {$agenda['title']} (ID: {$postId})\n";
    }
    
    echo "\n📊 Total agenda created: " . count($agendas) . "\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>