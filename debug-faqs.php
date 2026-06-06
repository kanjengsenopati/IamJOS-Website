<?php
// Debug FAQs table and data
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:f:\Antigravity\Projects\website-iamjos\backend\database\database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "=== FAQs DEBUG ===\n\n";
    
    // Check table structure
    echo "FAQs table structure:\n";
    $result = $db->query("PRAGMA table_info(faqs)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']} ({$row['type']})\n";
    }
    
    echo "\nTotal FAQs count: ";
    $count = $db->query("SELECT COUNT(*) as count FROM faqs")->fetch()['count'];
    echo "$count\n";
    
    echo "\nFAQs with status breakdown:\n";
    $result = $db->query("SELECT status, COUNT(*) as count FROM faqs GROUP BY status");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- Status '{$row['status']}': {$row['count']} records\n";
    }
    
    echo "\nFirst 3 FAQs:\n";
    $result = $db->query("SELECT id, question, status FROM faqs LIMIT 3");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} Status:'{$row['status']}' {$row['question']}\n";
    }
    
    echo "\nPublished FAQs (what API should return):\n";
    $result = $db->query("SELECT id, question FROM faqs WHERE status = 'published' LIMIT 3");
    $publishedCount = 0;
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} {$row['question']}\n";
        $publishedCount++;
    }
    echo "Published count: $publishedCount\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>