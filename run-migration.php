<?php
// Simple script to run migration via web request
header('Content-Type: text/plain');

try {
    // Create connection
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Create FAQs table
    $sql = "CREATE TABLE IF NOT EXISTS faqs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question VARCHAR(255) NOT NULL,
        answer TEXT NOT NULL,
        order_index INTEGER DEFAULT 0,
        status VARCHAR(20) DEFAULT 'published',
        created_by INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )";
    
    $db->exec($sql);
    
    // Create indexes
    $db->exec("CREATE INDEX IF NOT EXISTS idx_faqs_status_order ON faqs (status, order_index)");
    
    echo "✅ FAQs table created successfully!\n";
    echo "Table structure:\n";
    
    $result = $db->query("PRAGMA table_info(faqs)");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- {$row['name']}: {$row['type']}\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>