<?php
// Seed journal-related categories
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Clear existing categories first (optional)
    $db->exec("DELETE FROM categories");
    
    $journalCategories = [
        ['name' => 'Berita Jurnal', 'slug' => 'berita-jurnal'],
        ['name' => 'Pengumuman Editor', 'slug' => 'pengumuman-editor'],
        ['name' => 'Call for Papers', 'slug' => 'call-for-papers'],
        ['name' => 'Panduan Penulis', 'slug' => 'panduan-penulis'],
        ['name' => 'Tutorial IamJOS', 'slug' => 'tutorial-iamjos'],
        ['name' => 'Update Sistem', 'slug' => 'update-sistem'],
        ['name' => 'Kebijakan Editorial', 'slug' => 'kebijakan-editorial'],
        ['name' => 'Acara & Konferensi', 'slug' => 'acara-konferensi'],
        ['name' => 'Penelitian Terbaru', 'slug' => 'penelitian-terbaru'],
        ['name' => 'Tips & Trik', 'slug' => 'tips-trik'],
    ];
    
    $stmt = $db->prepare("INSERT INTO categories (name, slug, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    
    foreach ($journalCategories as $cat) {
        $stmt->execute([$cat['name'], $cat['slug']]);
    }
    
    echo "✅ Journal Categories created successfully!\n";
    
    // Show created categories
    $result = $db->query("SELECT id, name, slug FROM categories ORDER BY id");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} {$row['name']} ({$row['slug']})\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>