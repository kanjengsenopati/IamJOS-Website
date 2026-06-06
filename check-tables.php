<?php
// Check table structures
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "=== CATEGORIES TABLE ===\n";
    $result = $db->query("PRAGMA table_info(categories)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']}: {$row['type']}\n";
    }
    
    echo "\n=== POSTS TABLE ===\n";  
    $result = $db->query("PRAGMA table_info(posts)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']}: {$row['type']}\n";
    }
    
    echo "\n=== TAGS TABLE ===\n";
    $result = $db->query("PRAGMA table_info(tags)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']}: {$row['type']}\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>