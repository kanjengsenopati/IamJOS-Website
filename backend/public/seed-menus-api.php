<?php

require_once '../vendor/autoload.php';

use App\Models\Menu;
use App\Models\MenuItem;
use Illuminate\Support\Facades\DB;

// Bootstrap Laravel
$app = require_once '../bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

header('Content-Type: application/json');

try {
    DB::beginTransaction();
    
    // Clear existing menus
    MenuItem::truncate();
    Menu::truncate();
    
    // Create Header Menu
    $headerMenu = Menu::create([
        'name' => 'Header Navigation',
        'position' => 'header'
    ]);
    
    // Add header menu items
    MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'Beranda',
        'url' => '/',
        'sort_order' => 1,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'Tentang Jurnal',
        'url' => '/about',
        'sort_order' => 2,
        'parent_id' => null
    ]);
    
    // Create "Publikasi" parent item
    $publikasiItem = MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'Publikasi',
        'url' => '#',
        'sort_order' => 3,
        'parent_id' => null
    ]);
    
    // Add child items to "Publikasi"
    MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'Artikel Terbaru',
        'url' => '/posts',
        'sort_order' => 1,
        'parent_id' => $publikasiItem->id
    ]);
    
    MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'Arsip Jurnal',
        'url' => '/archives',
        'sort_order' => 2,
        'parent_id' => $publikasiItem->id
    ]);
    
    MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'Panduan Penulis',
        'url' => '/author-guidelines',
        'sort_order' => 4,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $headerMenu->id,
        'label' => 'FAQ',
        'url' => '/faq',
        'sort_order' => 5,
        'parent_id' => null
    ]);
    
    // Create Footer Menu
    $footerMenu = Menu::create([
        'name' => 'Footer Links',
        'position' => 'footer'
    ]);
    
    // Add footer menu items
    MenuItem::create([
        'menu_id' => $footerMenu->id,
        'label' => 'Kebijakan Privasi',
        'url' => '/privacy-policy',
        'sort_order' => 1,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $footerMenu->id,
        'label' => 'Syarat & Ketentuan',
        'url' => '/terms-conditions',
        'sort_order' => 2,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $footerMenu->id,
        'label' => 'Kontak',
        'url' => '/contact',
        'sort_order' => 3,
        'parent_id' => null
    ]);
    
    MenuItem::create([
        'menu_id' => $footerMenu->id,
        'label' => 'Sitemap',
        'url' => '/sitemap',
        'sort_order' => 4,
        'parent_id' => null
    ]);
    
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
    
    DB::commit();
    
    echo json_encode([
        'success' => true,
        'message' => 'Menus seeded successfully!',
        'data' => [
            'header_menu' => $headerMenu->load('items'),
            'footer_menu' => $footerMenu->load('items'), 
            'sidebar_menu' => $sidebarMenu->load('items')
        ]
    ]);
    
} catch (Exception $e) {
    DB::rollBack();
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error seeding menus: ' . $e->getMessage()
    ]);
}