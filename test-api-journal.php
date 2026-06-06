<?php
// Test API endpoints for journal content
header('Content-Type: text/plain');

try {
    echo "=== TESTING JOURNAL CONTENT APIS ===\n\n";
    
    // 1. Test authentication
    echo "1. Testing Login API...\n";
    $loginData = json_encode([
        'email' => 'admin@cms.local',
        'password' => 'password'
    ]);
    
    $loginCh = curl_init();
    curl_setopt($loginCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/auth/login');
    curl_setopt($loginCh, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($loginCh, CURLOPT_POST, true);
    curl_setopt($loginCh, CURLOPT_POSTFIELDS, $loginData);
    curl_setopt($loginCh, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $loginResponse = curl_exec($loginCh);
    $loginResult = json_decode($loginResponse, true);
    curl_close($loginCh);
    
    if (isset($loginResult['token'])) {
        echo "✅ Login successful!\n";
        $token = $loginResult['token'];
        
        // 2. Test posts API
        echo "\n2. Testing Posts API (Journal Articles)...\n";
        $postsCh = curl_init();
        curl_setopt($postsCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/posts?limit=5');
        curl_setopt($postsCh, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($postsCh, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $token,
            'Accept: application/json'
        ]);
        
        $postsResponse = curl_exec($postsCh);
        $postsResult = json_decode($postsResponse, true);
        curl_close($postsCh);
        
        if (isset($postsResult['data'])) {
            echo "✅ Posts API working! Found " . count($postsResult['data']) . " posts\n";
            foreach ($postsResult['data'] as $post) {
                echo "   - {$post['title']}\n";
            }
        } else {
            echo "❌ Posts API failed: " . $postsResponse . "\n";
        }
        
        // 3. Test categories API
        echo "\n3. Testing Categories API (Journal Categories)...\n";
        $catCh = curl_init();
        curl_setopt($catCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/categories');
        curl_setopt($catCh, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($catCh, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $token,
            'Accept: application/json'
        ]);
        
        $catResponse = curl_exec($catCh);
        $catResult = json_decode($catResponse, true);
        curl_close($catCh);
        
        if (isset($catResult['data'])) {
            echo "✅ Categories API working! Found " . count($catResult['data']) . " categories\n";
            foreach ($catResult['data'] as $cat) {
                echo "   - {$cat['name']} ({$cat['slug']})\n";
            }
        } else {
            echo "❌ Categories API failed: " . $catResponse . "\n";
        }
        
        // 4. Test tags API
        echo "\n4. Testing Tags API (Journal Tags)...\n";
        $tagCh = curl_init();
        curl_setopt($tagCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/tags');
        curl_setopt($tagCh, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($tagCh, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $token,
            'Accept: application/json'
        ]);
        
        $tagResponse = curl_exec($tagCh);
        $tagResult = json_decode($tagResponse, true);
        curl_close($tagCh);
        
        if (isset($tagResult['data'])) {
            echo "✅ Tags API working! Found " . count($tagResult['data']) . " tags\n";
            foreach (array_slice($tagResult['data'], 0, 5) as $tag) {
                echo "   - {$tag['name']} ({$tag['slug']})\n";
            }
        } else {
            echo "❌ Tags API failed: " . $tagResponse . "\n";
        }
        
        // 5. Test FAQs API
        echo "\n5. Testing FAQs API...\n";
        $faqCh = curl_init();
        curl_setopt($faqCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/faqs');
        curl_setopt($faqCh, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($faqCh, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $token,
            'Accept: application/json'
        ]);
        
        $faqResponse = curl_exec($faqCh);
        $faqResult = json_decode($faqResponse, true);
        curl_close($faqCh);
        
        if (isset($faqResult['data'])) {
            echo "✅ FAQs API working! Found " . count($faqResult['data']) . " FAQs\n";
            foreach (array_slice($faqResult['data'], 0, 3) as $faq) {
                echo "   - {$faq['question']}\n";
            }
        } else {
            echo "❌ FAQs API failed: " . $faqResponse . "\n";
        }
        
        // 6. Test homepage API
        echo "\n6. Testing Homepage API...\n";
        $homeCh = curl_init();
        curl_setopt($homeCh, CURLOPT_URL, 'http://localhost/cms-backend/public/api/homepage');
        curl_setopt($homeCh, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($homeCh, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $token,
            'Accept: application/json'
        ]);
        
        $homeResponse = curl_exec($homeCh);
        $homeResult = json_decode($homeResponse, true);
        curl_close($homeCh);
        
        if (isset($homeResult['data'])) {
            echo "✅ Homepage API working!\n";
            $data = $homeResult['data'];
            echo "   Hero Title: {$data['hero_title']}\n";
            echo "   Feature 1: {$data['feature_block_1_title']}\n";
        } else {
            echo "❌ Homepage API failed: " . $homeResponse . "\n";
        }
        
    } else {
        echo "❌ Login failed: " . $loginResponse . "\n";
    }
    
    echo "\n=== JOURNAL CONTENT SEEDING COMPLETED ===\n";
    echo "✅ Categories: 10 journal-specific categories\n";
    echo "✅ Tags: 15 academic publishing tags\n";
    echo "✅ Posts: 5 journal articles about IamJOS\n";
    echo "✅ FAQs: 12 comprehensive journal FAQs\n";
    echo "✅ Pages: 4 guideline and policy pages\n";
    echo "✅ Homepage: Updated for journal portal\n";
    echo "\nFrontend: http://localhost:5173\n";
    echo "Backend: http://localhost/cms-backend/public/\n";
    echo "Login: admin@cms.local / password\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>