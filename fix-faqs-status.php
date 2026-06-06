<?php
// Fix FAQs status from 'active' to 'published'
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:f:\Antigravity\Projects\website-iamjos\backend\database\database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "=== FIXING FAQs STATUS ===\n\n";
    
    // Update all 'active' FAQs to 'published'
    $stmt = $db->prepare("UPDATE faqs SET status = 'published' WHERE status = 'active'");
    $stmt->execute();
    
    $updatedCount = $db->lastInsertId() ?: $stmt->rowCount();
    echo "✅ Updated $updatedCount FAQs from 'active' to 'published'\n";
    
    // Verify the change
    echo "\nVerification:\n";
    $result = $db->query("SELECT status, COUNT(*) as count FROM faqs GROUP BY status");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- Status '{$row['status']}': {$row['count']} records\n";
    }
    
    echo "\nFirst 3 published FAQs:\n";
    $result = $db->query("SELECT id, question FROM faqs WHERE status = 'published' LIMIT 3");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} " . substr($row['question'], 0, 50) . "...\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>