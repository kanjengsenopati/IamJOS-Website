<?php
// Seed journal-related tags for academic publishing
header('Content-Type: text/plain');

try {
    $db = new PDO('sqlite:F:/Antigravity/Projects/laragon/www/cms-backend/database/database.sqlite');
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Clear existing tags first (optional)
    $db->exec("DELETE FROM tags");
    
    $journalTags = [
        ['name' => 'Peer Review', 'slug' => 'peer-review'],
        ['name' => 'Open Access', 'slug' => 'open-access'],
        ['name' => 'Submission', 'slug' => 'submission'],
        ['name' => 'Editorial', 'slug' => 'editorial'],
        ['name' => 'Manuscript', 'slug' => 'manuscript'],
        ['name' => 'Publication', 'slug' => 'publication'],
        ['name' => 'Research', 'slug' => 'research'],
        ['name' => 'Academic', 'slug' => 'academic'],
        ['name' => 'IamJOS System', 'slug' => 'iamjos-system'],
        ['name' => 'Guidelines', 'slug' => 'guidelines'],
        ['name' => 'Citation', 'slug' => 'citation'],
        ['name' => 'Plagiarism', 'slug' => 'plagiarism'],
        ['name' => 'Conference', 'slug' => 'conference'],
        ['name' => 'Journal Management', 'slug' => 'journal-management'],
        ['name' => 'Author Guidelines', 'slug' => 'author-guidelines'],
    ];
    
    $stmt = $db->prepare("INSERT INTO tags (name, slug, created_at, updated_at) VALUES (?, ?, datetime('now'), datetime('now'))");
    
    foreach ($journalTags as $tag) {
        $stmt->execute([$tag['name'], $tag['slug']]);
    }
    
    echo "✅ Journal Tags created successfully!\n";
    
    // Show created tags
    $result = $db->query("SELECT id, name, slug FROM tags ORDER BY id");
    while ($row = $result->fetch(PDO::FETCH_ASSOC)) {
        echo "- ID:{$row['id']} {$row['name']} ({$row['slug']})\n";
    }
    
} catch (Exception $e) {
    echo "❌ Error: " . $e->getMessage() . "\n";
}
?>