<?php
// Seed tags for portal
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    $tags = [
        ['name' => 'Breaking News', 'slug' => 'breaking-news'],
        ['name' => 'Trending', 'slug' => 'trending'],
        ['name' => 'Urgent', 'slug' => 'urgent'],
        ['name' => 'Update', 'slug' => 'update'],
        ['name' => 'Announcement', 'slug' => 'announcement'],
        ['name' => 'Event', 'slug' => 'event'],
        ['name' => 'Hot News', 'slug' => 'hot-news'],
        ['name' => 'Special', 'slug' => 'special'],
    ];
    
    $stmt = $db->prepare("INSERT OR IGNORE INTO tags (name, slug, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    
    foreach ($tags as $tag) {
        $stmt->execute([$tag['name'], $tag['slug']]);
    }
    
    echo "✅ Tags created successfully!\n";
    
    // Show created tags
    $result = $db->query("SELECT id, name, slug FROM tags ORDER BY id");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} {$row['name']} ({$row['slug']})\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>