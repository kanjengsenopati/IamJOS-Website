<?php
// Check which database is actually being used
header('Content-Type: text/plain');

try {
    echo "=== DATABASE CONFIGURATION CHECK ===\n\n";
    
    // Check .env file in Laragon
    $envFile = 'F:/Antigravity/Projects/laragon/www/cms-backend/.env';
    if (file_exists($envFile)) {
        echo "📄 .env file found in Laragon directory\n";
        $envContent = file_get_contents($envFile);
        
        // Extract database config
        preg_match('/DB_CONNECTION=(.*)/', $envContent, $connection);
        preg_match('/DB_HOST=(.*)/', $envContent, $host);
        preg_match('/DB_PORT=(.*)/', $envContent, $port);
        preg_match('/DB_DATABASE=(.*)/', $envContent, $database);
        preg_match('/DB_USERNAME=(.*)/', $envContent, $username);
        
        echo "\n🔧 Database Configuration:\n";
        echo "Connection: " . (isset($connection[1]) ? trim($connection[1]) : 'Not set') . "\n";
        echo "Host: " . (isset($host[1]) ? trim($host[1]) : 'Not set') . "\n";
        echo "Port: " . (isset($port[1]) ? trim($port[1]) : 'Not set') . "\n";
        echo "Database: " . (isset($database[1]) ? trim($database[1]) : 'Not set') . "\n";
        echo "Username: " . (isset($username[1]) ? trim($username[1]) : 'Not set') . "\n";
        
    } else {
        echo "❌ .env file not found in Laragon directory\n";
    }
    
    // Try to connect and check actual database type
    echo "\n🔍 Testing Database Connection:\n";
    
    // Try SQLite first (since our scripts worked with it)
    $sqliteDb = 'F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite';
    if (file_exists($sqliteDb)) {
        echo "✅ SQLite database file exists: " . filesize($sqliteDb) . " bytes\n";
        
        try {
            $db = new PDO('sqlite:' . $sqliteDb);
            $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            // Check if tables exist
            $tables = $db->query("SELECT name FROM sqlite_master WHERE type='table'")->fetchAll(PDO::FETCH_COLUMN);
            echo "✅ SQLite connection successful - Found " . count($tables) . " tables\n";
            
            // Check content
            $posts = $db->query("SELECT COUNT(*) as count FROM posts")->fetch()['count'];
            $categories = $db->query("SELECT COUNT(*) as count FROM categories")->fetch()['count'];
            $tags = $db->query("SELECT COUNT(*) as count FROM tags")->fetch()['count'];
            
            echo "   - Posts: $posts\n";
            echo "   - Categories: $categories\n";
            echo "   - Tags: $tags\n";
            
        } catch (Exception $e) {
            echo "❌ SQLite connection failed: " . $e->getMessage() . "\n";
        }
        
    } else {
        echo "❌ SQLite database file not found\n";
    }
    
    // Try PostgreSQL connection if configured
    echo "\n🐘 Testing PostgreSQL Connection:\n";
    try {
        $pgsql = new PDO('pgsql:host=127.0.0.1;port=5432;dbname=cms_db', 'postgres', 'apkankm0811');
        $pgsql->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Check tables
        $tables = $pgsql->query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname = 'public'")->fetchAll(PDO::FETCH_COLUMN);
        echo "✅ PostgreSQL connection successful - Found " . count($tables) . " tables\n";
        
        // Check content
        $posts = $pgsql->query("SELECT COUNT(*) as count FROM posts")->fetch()['count'];
        $categories = $pgsql->query("SELECT COUNT(*) as count FROM categories")->fetch()['count'];
        $tags = $pgsql->query("SELECT COUNT(*) as count FROM tags")->fetch()['count'];
        
        echo "   - Posts: $posts\n";
        echo "   - Categories: $categories\n";
        echo "   - Tags: $tags\n";
        
    } catch (Exception $e) {
        echo "❌ PostgreSQL connection failed: " . $e->getMessage() . "\n";
    }
    
    // Check Laravel database connection via artisan
    echo "\n⚙️ Laravel Database Status:\n";
    $laravelPath = 'F:/Antigravity/Projects/laragon/www/cms-backend';
    if (is_dir($laravelPath)) {
        // Try to read Laravel config
        $configPath = $laravelPath . '/config/database.php';
        if (file_exists($configPath)) {
            echo "✅ Laravel config found\n";
        }
        
        // Check if we can determine which driver Laravel is using
        $dbConfigCmd = "cd \"$laravelPath\" && php artisan config:show database.default 2>nul";
        $dbConfig = shell_exec($dbConfigCmd);
        if ($dbConfig) {
            echo "Laravel default DB: " . trim($dbConfig) . "\n";
        }
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>