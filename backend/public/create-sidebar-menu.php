<?php

require_once '../vendor/autoload.php';

use App\Models\Menu;
use App\Models\MenuItem;

// Bootstrap Laravel
$app = require_once '../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

header('Content-Type: application/json');

try {
    // Create Sidebar Menu
    $sidebarMenu = Menu::create([
        'name' => 'Sidebar Navigation',
        'position' => 'sidebar'
    ]);
    
    // Add sidebar menu items
    $quickLinksParent = MenuItem::create([
        'menu_id' => $sidebarMenu->id,
        'label' => 'Quick Links',
        'url' => '#',
        'sort_order' => 1,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $sidebarMenu->id,
        'label' => 'Submit Article',
        'url' => '/submit',
        'sort_order' => 1,
        'parent_id' => $quickLinksParent->id
    ]);
    
    MenuItem::create([
        'menu_id' => $sidebarMenu->id,
        'label' => 'Reviewer Guidelines',
        'url' => '/reviewer-guidelines',
        'sort_order' => 2,
        'parent_id' => $quickLinksParent->id
    ]);
    
    MenuItem::create([
        'menu_id' => $sidebarMenu->id,
        'label' => 'Editorial Board',
        'url' => '/editorial-board',
        'sort_order' => 3,
        'parent_id' => $quickLinksParent->id
    ]);
    
    // Add another top-level item
    MenuItem::create([
        'menu_id' => $sidebarMenu->id,
        'label' => 'Current Issue',
        'url' => '/current-issue',
        'sort_order' => 2,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $sidebarMenu->id,
        'label' => 'Archives',
        'url' => '/archives',
        'sort_order' => 3,
        'parent_id' => null
    ]);
    
    // Load the menu with its items for response
    $sidebarMenu->load('items');
    
    echo json_encode([
        'success' => true,
        'message' => 'Sidebar menu created successfully!',
        'data' => $sidebarMenu
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error creating sidebar menu: ' . $e->getMessage()
    ]);
}