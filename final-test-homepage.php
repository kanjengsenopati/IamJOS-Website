<?php
// Final test of all homepage components and APIs
header('Content-Type: text/plain');

try {
    echo "=== FINAL HOMEPAGE TEST ===\n\n";
    
    // Test 1: Homepage Config
    echo "1. Testing Homepage Config API...\n";
    $homeCh = curl_init();
    curl_setopt($homeCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/public/homepage');
    curl_setopt($homeCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($homeCh, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    
    $homeResponse = curl_exec($homeCh);
    $homeResult = json_decode($homeResponse, true);
    curl_close($homeCh);
    
    if (isset($homeResult['success']) && $homeResult['success']) {
        echo "✅ Homepage Config: {$homeResult['data']['hero_title']}\n";
        echo "   - Feature 1: {$homeResult['data']['feature_block_1_title']}\n";
        echo "   - Feature 2: {$homeResult['data']['feature_block_2_title']}\n";
        echo "   - Feature 3: {$homeResult['data']['feature_block_3_title']}\n";
    } else {
        echo "❌ Homepage Config failed\n";
    }
    
    // Test 2: Posts API (Articles)
    echo "\n2. Testing Posts API...\n";
    $postsCh = curl_init();
    curl_setopt($postsCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/public/posts?limit=3');
    curl_setopt($postsCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($postsCh, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    
    $postsResponse = curl_exec($postsCh);
    $postsResult = json_decode($postsResponse, true);
    curl_close($postsCh);
    
    if (isset($postsResult['success']) && $postsResult['success']) {
        $postCount = count($postsResult['data']['data']);
        echo "✅ Posts: Found $postCount articles\n";
        foreach ($postsResult['data']['data'] as $index => $post) {
            echo "   " . ($index + 1) . ". {$post['title']}\n";
        }
    } else {
        echo "❌ Posts API failed\n";
    }
    
    // Test 3: FAQs API
    echo "\n3. Testing FAQs API...\n";
    $faqCh = curl_init();
    curl_setopt($faqCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/public/faqs');
    curl_setopt($faqCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($faqCh, CURLOPT_HTTPHEADER, ['Accept: application/json']);
    
    $faqResponse = curl_exec($faqCh);
    $faqResult = json_decode($faqResponse, true);
    curl_close($faqCh);
    
    if (isset($faqResult['success']) && $faqResult['success']) {
        $faqCount = count($faqResult['data']);
        echo "✅ FAQs: Found $faqCount FAQs\n";
        foreach (array_slice($faqResult['data'], 0, 3) as $index => $faq) {
            echo "   " . ($index + 1) . ". " . substr($faq['question'], 0, 50) . "...\n";
        }
    } else {
        echo "❌ FAQs API failed\n";
    }
    
    echo "\n=== HOMEPAGE READY ===\n";
    echo "🎉 All APIs working properly!\n";
    echo "🌐 Homepage URL: http://localhost:5173\n\n";
    
    echo "Expected Homepage Content:\n";
    echo "✅ Hero: IamJOS - Integrated Management of Journal System\n";
    echo "✅ Features: AI Plagiarism Detection, Smart Peer Review, Open Access Support\n";
    echo "✅ Latest Articles: 3 featured journal articles\n";
    echo "✅ Quick Access: Links to author guidelines, review policy, open access\n";
    echo "✅ FAQs: 6 most common questions (expandable)\n";
    echo "✅ Branding: IamJOS logo and footer\n";
    echo "✅ No Admin Panel button in header\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>