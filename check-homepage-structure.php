<?php
// Check homepage_config table structure
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "homepage_config table structure:\n";
    $result = $db->query("PRAGMA table_info(homepage_config)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']} ({$row['type']})\n";
    }
    
    echo "\nCurrent data:\n";
    $result = $db->query("SELECT * FROM homepage_config LIMIT 5");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        print_r($row);
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>