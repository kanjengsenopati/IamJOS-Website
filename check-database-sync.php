<?php
// Check which database Laravel is using vs where we seeded data
header('Content-Type: text/plain');

try {
    echo "=== DATABASE SYNC CHECK ===\n\n";
    
    // Check Laravel Database Path
    $laravelEnv = file_get_contents('F:/Antigravity/Projects/laragon/www/cms-backend/.env');
    preg_match('/DB_DATABASE=(.*)/', $laravelEnv, $dbPath);
    
    echo "Laravel DB Path: " . trim($dbPath[1]) . "\n";
    echo "Seeding DB Path: F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite\n\n";
    
    // Check if Laravel database exists
    $laravelDbPath = trim($dbPath[1]);
    if (file_exists($laravelDbPath)) {
        echo "✅ Laravel database exists: " . filesize($laravelDbPath) . " bytes\n";
        
        // Connect to Laravel database
        $laravelDb = new PDO('sqlite:' . $laravelDbPath);
        $laravelDb->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Check content
        $posts = $laravelDb->query("SELECT COUNT(*) as count FROM posts")->fetch()['count'];
        $categories = $laravelDb->query("SELECT COUNT(*) as count FROM categories")->fetch()['count'];
        
        // Check if FAQs table exists
        $tables = $laravelDb->query("SELECT name FROM sqlite_master WHERE type='table' AND name='faqs'")->fetchAll();
        $hasFaqs = count($tables) > 0;
        
        echo "Laravel DB Content:\n";
        echo "- Posts: $posts\n";
        echo "- Categories: $categories\n";
        echo "- FAQs table: " . ($hasFaqs ? "EXISTS" : "MISSING") . "\n";
        
        if ($hasFaqs) {
            $faqs = $laravelDb->query("SELECT COUNT(*) as count FROM faqs")->fetch()['count'];
            echo "- FAQs: $faqs\n";
        }
        
    } else {
        echo "❌ Laravel database not found\n";
    }
    
    // Check seeding database
    $seedingDbPath = 'F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite';
    if (file_exists($seedingDbPath)) {
        echo "\n✅ Seeding database exists: " . filesize($seedingDbPath) . " bytes\n";
        
        $seedingDb = new PDO('sqlite:' . $seedingDbPath);
        $seedingDb->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        $posts = $seedingDb->query("SELECT COUNT(*) as count FROM posts")->fetch()['count'];
        $categories = $seedingDb->query("SELECT COUNT(*) as count FROM categories")->fetch()['count'];
        $faqs = $seedingDb->query("SELECT COUNT(*) as count FROM faqs")->fetch()['count'];
        
        echo "Seeding DB Content:\n";
        echo "- Posts: $posts\n";
        echo "- Categories: $categories\n";
        echo "- FAQs: $faqs\n";
        
    } else {
        echo "❌ Seeding database not found\n";
    }
    
    echo "\n=== SOLUTION ===\n";
    if ($laravelDbPath !== $seedingDbPath) {
        echo "❌ Database MISMATCH detected!\n";
        echo "Laravel is using: $laravelDbPath\n";
        echo "We seeded data to: $seedingDbPath\n\n";
        echo "SOLUTION: Copy seeded database to Laravel path\n";
        echo "Command: copy \"$seedingDbPath\" \"$laravelDbPath\"\n";
    } else {
        echo "✅ Databases are synced\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>