<?php
// Create basic header and footer menus for public site
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:f:\Antigravity\Projects\website-iamjos\backend\database\database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    echo "=== CREATING BASIC MENUS ===\n\n";
    
    // Check if menus table exists
    $tables = $db->query("SELECT name FROM sqlite_master WHERE type='table' AND name='menus'")->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('menus', $tables)) {
        echo "❌ Menus table not found\n";
        exit;
    }
    
    // Clear existing menus
    $db->exec("DELETE FROM menus");
    $db->exec("DELETE FROM menu_items");
    
    // Create Header Menu
    $headerMenu = $db->prepare("INSERT INTO menus (name, position, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    $headerMenu->execute(['Header Navigation', 'header']);
    $headerMenuId = $db->lastInsertId();
    
    // Create Sidebar Menu
    $sidebarMenu = $db->prepare("INSERT INTO menus (name, position, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    $sidebarMenu->execute(['Sidebar Navigation', 'sidebar']);
    $sidebarMenuId = $db->lastInsertId();
    
    // Create Footer Menu  
    $footerMenu = $db->prepare("INSERT INTO menus (name, position, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    $footerMenu->execute(['Footer Links', 'footer']);
    $footerMenuId = $db->lastInsertId();
    
    // Header Menu Items
    $headerItems = [
        ['label' => 'Home', 'url' => '/', 'order' => 1],
        ['label' => 'About IamJOS', 'url' => '/page/about-iamjos', 'order' => 2],
        ['label' => 'Author Guidelines', 'url' => '/page/author-guidelines', 'order' => 3],
        ['label' => 'Peer Review', 'url' => '/page/peer-review-policy', 'order' => 4],
        ['label' => 'Open Access', 'url' => '/page/open-access-policy', 'order' => 5],
    ];
    
    // Footer Menu Items
    $footerItems = [
        ['label' => 'About IamJOS', 'url' => '/page/about-iamjos', 'order' => 1],
        ['label' => 'Author Guidelines', 'url' => '/page/author-guidelines', 'order' => 2],
        ['label' => 'Peer Review Policy', 'url' => '/page/peer-review-policy', 'order' => 3],
        ['label' => 'Open Access Policy', 'url' => '/page/open-access-policy', 'order' => 4],
    ];
    
    // Sidebar Menu Items dengan Parent-Child struktur
    $sidebarItems = [
        ['label' => 'Quick Links', 'url' => '#', 'order' => 1, 'parent' => null],
        ['label' => 'Submit Article', 'url' => '/submit', 'order' => 1, 'parent' => 'Quick Links'],
        ['label' => 'Reviewer Guidelines', 'url' => '/reviewer-guidelines', 'order' => 2, 'parent' => 'Quick Links'],
        ['label' => 'Editorial Board', 'url' => '/editorial-board', 'order' => 3, 'parent' => 'Quick Links'],
        ['label' => 'Current Issue', 'url' => '/current-issue', 'order' => 2, 'parent' => null],
        ['label' => 'Archives', 'url' => '/archives', 'order' => 3, 'parent' => null],
    ];
    
    $itemStmt = $db->prepare("INSERT INTO menu_items (menu_id, label, url, sort_order, parent_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))");
    
    // Insert header items
    foreach ($headerItems as $item) {
        $itemStmt->execute([$headerMenuId, $item['label'], $item['url'], $item['order'], null]);
    }
    
    // Insert footer items
    foreach ($footerItems as $item) {
        $itemStmt->execute([$footerMenuId, $item['label'], $item['url'], $item['order'], null]);
    }
    
    // Insert sidebar items dengan parent-child relationship
    $parentIds = [];
    foreach ($sidebarItems as $item) {
        if ($item['parent'] === null) {
            // Top-level item
            $itemStmt->execute([$sidebarMenuId, $item['label'], $item['url'], $item['order'], null]);
            $parentIds[$item['label']] = $db->lastInsertId();
        } else {
            // Child item
            $parentId = $parentIds[$item['parent']] ?? null;
            $itemStmt->execute([$sidebarMenuId, $item['label'], $item['url'], $item['order'], $parentId]);
        }
    }
    
    echo "✅ Created header menu with " . count($headerItems) . " items\n";
    echo "✅ Created sidebar menu with " . count($sidebarItems) . " items (with parent-child structure)\n";
    echo "✅ Created footer menu with " . count($footerItems) . " items\n";
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>