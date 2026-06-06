<?php
// Check FAQs table structure
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "FAQs table structure:\n";
    $result = $db->query("PRAGMA table_info(faqs)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']} ({$row['type']})\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>