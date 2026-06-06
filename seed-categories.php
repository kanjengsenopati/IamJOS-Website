<?php
// Seed categories for portal
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $categories = [
        ['name' => 'Berita Utama', 'slug' => 'berita-utama'],
        ['name' => 'Politik', 'slug' => 'politik'],
        ['name' => 'Ekonomi', 'slug' => 'ekonomi'],
        ['name' => 'Olahraga', 'slug' => 'olahraga'],
        ['name' => 'Teknologi', 'slug' => 'teknologi'],
        ['name' => 'Kesehatan', 'slug' => 'kesehatan'],
        ['name' => 'Agenda', 'slug' => 'agenda'],
    ];
    
    $stmt = $db->prepare("INSERT OR IGNORE INTO categories (name, slug, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    
    foreach ($categories as $cat) {
        $stmt->execute([$cat['name'], $cat['slug']]);
    }
    
    echo "✅ Categories created successfully!\n";
    
    // Show created categories
    $result = $db->query("SELECT id, name, slug FROM categories ORDER BY id");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} {$row['name']} ({$row['slug']})\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>