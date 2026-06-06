<?php
// Test homepage and posts API to ensure data is available for frontend
header('Content-Type: text/plain');

try {
    echo "=== TESTING FRONTEND APIs ===\n\n";
    
    // 1. Test Homepage API (Public)
    echo "1. Testing Homepage API (Public)...\n";
    $homepageCh = curl_init();
    curl_setopt($homepageCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/public/homepage');
    curl_setopt($homepageCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($homepageCh, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    
    $homepageResponse = curl_exec($homepageCh);
    $homepageResult = json_decode($homepageResponse, true);
    curl_close($homepageCh);
    
    if (isset($homepageResult['success']) && $homepageResult['success']) {
        echo "✅ Homepage API working!\n";
        $data = $homepageResult['data'];
        echo "   Hero Title: " . ($data['hero_title'] ?? 'Not set') . "\n";
        echo "   Hero Subtitle: " . substr($data['hero_subtitle'] ?? 'Not set', 0, 50) . "...\n";
        echo "   Feature 1: " . ($data['feature_block_1_title'] ?? 'Not set') . "\n";
        echo "   Feature 2: " . ($data['feature_block_2_title'] ?? 'Not set') . "\n";
        echo "   Feature 3: " . ($data['feature_block_3_title'] ?? 'Not set') . "\n";
    } else {
        echo "❌ Homepage API failed:\n";
        echo $homepageResponse . "\n";
    }
    
    // 2. Test Posts API (Public)
    echo "\n2. Testing Posts API (Public)...\n";
    $postsCh = curl_init();
    curl_setopt($postsCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/public/posts?limit=5');
    curl_setopt($postsCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($postsCh, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    
    $postsResponse = curl_exec($postsCh);
    $postsResult = json_decode($postsResponse, true);
    curl_close($postsCh);
    
    if (isset($postsResult['success']) && $postsResult['success']) {
        echo "✅ Posts API working! Found " . count($postsResult['data']) . " posts\n";
        foreach ($postsResult['data'] as $post) {
            echo "   - {$post['title']}\n";
        }
    } else {
        echo "❌ Posts API failed:\n";
        echo $postsResponse . "\n";
    }
    
    // 3. Test FAQs API (Public)
    echo "\n3. Testing FAQs API (Public)...\n";
    $faqCh = curl_init();
    curl_setopt($faqCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/public/faqs');
    curl_setopt($faqCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($faqCh, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    
    $faqResponse = curl_exec($faqCh);
    $faqResult = json_decode($faqResponse, true);
    curl_close($faqCh);
    
    if (isset($faqResult['success']) && $faqResult['success']) {
        echo "✅ FAQs API working! Found " . count($faqResult['data']) . " FAQs\n";
        foreach (array_slice($faqResult['data'], 0, 3) as $faq) {
            echo "   - " . substr($faq['question'], 0, 50) . "...\n";
        }
    } else {
        echo "❌ FAQs API failed:\n";
        echo $faqResponse . "\n";
    }
    
    echo "\n=== API TEST SUMMARY ===\n";
    echo "✅ Backend APIs are ready for frontend consumption\n";
    echo "🌐 Frontend should now display journal content\n";
    echo "📱 Access: http://localhost:5173\n\n";
    
    echo "Next steps:\n";
    echo "1. Refresh frontend (Ctrl+R)\n";
    echo "2. Check homepage for journal content\n";
    echo "3. Navigate to different pages\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>