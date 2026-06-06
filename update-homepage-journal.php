<?php
// Update homepage configuration for journal portal
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Clear existing homepage config and insert new one
    $db->exec("DELETE FROM homepage_config");
    
    // Journal homepage configuration
    $stmt = $db->prepare("INSERT INTO homepage_config (
        hero_title, hero_subtitle, hero_cta_label, hero_cta_url,
        feature_block_1_enabled, feature_block_1_title, feature_block_1_desc,
        feature_block_2_enabled, feature_block_2_title, feature_block_2_desc,
        feature_block_3_enabled, feature_block_3_title, feature_block_3_desc,
        updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))");
    
    $stmt->execute([
        'IamJOS - Integrated Management of Journal System',
        'Platform manajemen jurnal ilmiah modern dengan teknologi AI untuk publikasi berkualitas tinggi',
        'Submit Manuscript',
        '/author-guidelines',
        1, // feature_block_1_enabled
        'AI Plagiarism Detection',
        'Deteksi similarity real-time dengan database 50+ juta artikel ilmiah untuk menjaga orisinalitas publikasi',
        1, // feature_block_2_enabled
        'Smart Peer Review',
        'Sistem matching reviewer otomatis berdasarkan expertise dan workload untuk proses review yang efisien',
        1, // feature_block_3_enabled
        'Open Access Support',
        'Mendukung model open access dengan lisensi Creative Commons untuk aksesibilitas global knowledge'
    ]);
    
    echo "✅ Homepage configuration updated for journal portal!\n";
    
    // Show the updated configuration
    echo "\n📊 Homepage Configuration:\n";
    $result = $db->query("SELECT hero_title, hero_subtitle, hero_cta_label, 
                          feature_block_1_title, feature_block_2_title, feature_block_3_title 
                          FROM homepage_config LIMIT 1");
    $config = $result->fetch(PDO::FETCH_ASSOC);
    
    echo "Hero Title: {$config['hero_title']}\n";
    echo "Hero Subtitle: {$config['hero_subtitle']}\n";
    echo "CTA Button: {$config['hero_cta_label']}\n";
    echo "Feature 1: {$config['feature_block_1_title']}\n";
    echo "Feature 2: {$config['feature_block_2_title']}\n";
    echo "Feature 3: {$config['feature_block_3_title']}\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>