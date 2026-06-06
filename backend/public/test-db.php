<?php
echo "<h1>PHP Database Test</h1>";

// Display PHP version and loaded extensions
echo "<h2>PHP Version: " . phpversion() . "</h2>";

// Check loaded extensions
echo "<h3>Loaded Extensions:</h3>";
$extensions = get_loaded_extensions();
echo "<p>Total: " . count($extensions) . "</p>";
foreach ($extensions as $ext) {
    if (stripos($ext, 'sqlite') !== false || stripos($ext, 'pdo') !== false) {
        echo "<strong>$ext</strong><br>";
    }
}

// Test SQLite connection
echo "<h3>SQLite Test:</h3>";
try {
    $dbPath = __DIR__ . '/../database/database.sqlite';
    echo "Attempting to connect to: $dbPath<br>";
    
    if (!file_exists($dbPath)) {
        echo "<strong>ERROR:</strong> Database file does not exist!<br>";
    } else {
        echo "Database file exists: " . filesize($dbPath) . " bytes<br>";
        
        $pdo = new PDO("sqlite:$dbPath");
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Test query
        $stmt = $pdo->query("SELECT COUNT(*) as count FROM users");
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        echo "<strong>SUCCESS!</strong> Users count: " . $result['count'] . "<br>";
        
        // Test admin user
        $stmt = $pdo->prepare("SELECT email FROM users WHERE email = ? LIMIT 1");
        $stmt->execute(['admin@cms.local']);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            echo "<strong>Admin user found:</strong> " . $user['email'] . "<br>";
        } else {
            echo "<strong>Admin user not found!</strong><br>";
        }
    }
    
} catch (Exception $e) {
    echo "<strong>ERROR:</strong> " . $e->getMessage() . "<br>";
}
?>