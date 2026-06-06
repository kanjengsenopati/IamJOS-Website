<?php
// Check table relationships and structures
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "=== CHECKING TABLE STRUCTURES ===\n\n";
    
    // Check if post_category table exists
    $tables = $db->query("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE '%post%' OR name LIKE '%category%' OR name LIKE '%tag%'")->fetchAll(PDO::FETCH_COLUMN);
    
    echo "Related tables:\n";
    foreach ($tables as $table) {
        echo "- $table\n";
    }
    
    echo "\n";
    
    // Check post_category table if exists
    if (in_array('post_category', $tables)) {
        echo "post_category table structure:\n";
        $result = $db->query("PRAGMA table_info(post_category)");
        while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
            echo "- {$row['name']} ({$row['type']})\n";
        }
    }
    
    // Check post_tag table
    if (in_array('post_tag', $tables)) {
        echo "\npost_tag table structure:\n";
        $result = $db->query("PRAGMA table_info(post_tag)");
        while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
            echo "- {$row['name']} ({$row['type']})\n";
        }
    }
    
    // Check users table for author_id
    echo "\nusers table (for author_id):\n";
    $result = $db->query("SELECT id, name, email FROM users LIMIT 3");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} {$row['name']} ({$row['email']})\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>