<?php

namespace Tests\Unit;

use App\Services\SlugGeneratorService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/**
 * Unit tests for SlugGeneratorService.
 * Tests slug generation, uniqueness, and format validation.
 */
class SlugGeneratorServiceTest extends TestCase
{
    use RefreshDatabase;

    private SlugGeneratorService $slugGenerator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->slugGenerator = new SlugGeneratorService();
    }

    /** @test */
    public function slugify_converts_title_to_url_safe_format()
    {
        $testCases = [
            'Simple Title' => 'simple-title',
            'Title With Multiple   Spaces' => 'title-with-multiple-spaces',
            'Title-With-Existing-Hyphens' => 'title-with-existing-hyphens',
            'Title With Numbers 123' => 'title-with-numbers-123',
            'UPPERCASE TITLE' => 'uppercase-title',
            'MiXeD cAsE tItLe' => 'mixed-case-title',
            'Title with Special @#$% Characters!' => 'title-with-special-characters',
            'Title with üñīçødē characters' => 'title-with-characters',
            'Title    with    extra    spaces' => 'title-with-extra-spaces',
            '  Leading and trailing spaces  ' => 'leading-and-trailing-spaces',
            'Title.with.dots' => 'titlewithDots',
            'Title_with_underscores' => 'title-with-underscores',
            'Title--with--double--hyphens' => 'title-with-double-hyphens',
            '123 Numeric Start' => '123-numeric-start',
            'End with number 456' => 'end-with-number-456',
        ];

        foreach ($testCases as $input => $expected) {
            $result = $this->slugGenerator->slugify($input);
            $this->assertEquals($expected, $result, "Failed for input: '{$input}'");
            
            // Verify format constraints
            $this->assertMatchesRegularExpression('/^[a-z0-9-]*$/', $result, 
                "Slug '{$result}' contains invalid characters");
            $this->assertLessThanOrEqual(200, strlen($result), 
                "Slug '{$result}' exceeds 200 character limit");
        }
    }

    /** @test */
    public function slugify_handles_edge_cases()
    {
        // Empty string
        $this->assertEquals('', $this->slugGenerator->slugify(''));
        
        // Only special characters
        $this->assertEquals('', $this->slugGenerator->slugify('@#$%^&*()'));
        
        // Only spaces and hyphens
        $this->assertEquals('', $this->slugGenerator->slugify('   --- '));
        
        // Very long title (should truncate to 200 chars)
        $longTitle = str_repeat('Very Long Title With Many Words ', 20);
        $result = $this->slugGenerator->slugify($longTitle);
        $this->assertLessThanOrEqual(200, strlen($result));
        
        // Title that becomes empty after processing
        $this->assertEquals('', $this->slugGenerator->slugify('üñīçødē'));
        
        // Single character
        $this->assertEquals('a', $this->slugGenerator->slugify('a'));
        $this->assertEquals('1', $this->slugGenerator->slugify('1'));
    }

    /** @test */
    public function generate_creates_unique_slugs()
    {
        // Create a test table for testing
        DB::statement('CREATE TEMPORARY TABLE test_slugs (id INTEGER PRIMARY KEY, slug VARCHAR(200))');
        
        // Insert some existing slugs
        DB::table('test_slugs')->insert([
            ['slug' => 'test-slug'],
            ['slug' => 'test-slug-2'],
            ['slug' => 'test-slug-3'],
            ['slug' => 'another-slug'],
        ]);

        // Test generating unique slugs
        $testCases = [
            ['title' => 'Test Slug', 'expected_pattern' => '/^test-slug-\d+$/'],
            ['title' => 'Another Slug', 'expected_pattern' => '/^another-slug-\d+$/'],
            ['title' => 'Completely New Slug', 'expected' => 'completely-new-slug'],
        ];

        foreach ($testCases as $testCase) {
            $result = $this->slugGenerator->generate($testCase['title'], 'test_slugs');
            
            if (isset($testCase['expected'])) {
                $this->assertEquals($testCase['expected'], $result);
            } else {
                $this->assertMatchesRegularExpression($testCase['expected_pattern'], $result);
            }
            
            // Verify the generated slug doesn't exist
            $this->assertFalse(DB::table('test_slugs')->where('slug', $result)->exists());
            
            // Insert the generated slug for next iteration
            DB::table('test_slugs')->insert(['slug' => $result]);
        }
    }

    /** @test */
    public function generate_respects_exclude_id()
    {
        // Create test table
        DB::statement('CREATE TEMPORARY TABLE test_slugs (id INTEGER PRIMARY KEY, slug VARCHAR(200))');
        
        // Insert existing record
        DB::table('test_slugs')->insert(['id' => 5, 'slug' => 'existing-slug']);

        // Generate slug for updating the same record (should not conflict with itself)
        $result = $this->slugGenerator->generate('Existing Slug', 'test_slugs', 5);
        $this->assertEquals('existing-slug', $result);

        // Generate slug for a different record (should create unique version)
        $result2 = $this->slugGenerator->generate('Existing Slug', 'test_slugs', 999);
        $this->assertEquals('existing-slug-2', $result2);
    }

    /** @test */
    public function generate_handles_sequential_conflicts()
    {
        // Create test table
        DB::statement('CREATE TEMPORARY TABLE test_slugs (id INTEGER PRIMARY KEY, slug VARCHAR(200))');
        
        // Create a sequence of existing slugs
        $existingSlugs = [
            'popular-slug',
            'popular-slug-2', 
            'popular-slug-3',
            'popular-slug-4',
            'popular-slug-5',
        ];
        
        foreach ($existingSlugs as $slug) {
            DB::table('test_slugs')->insert(['slug' => $slug]);
        }

        // Generate new slug should pick next available number
        $result = $this->slugGenerator->generate('Popular Slug', 'test_slugs');
        $this->assertEquals('popular-slug-6', $result);

        // Add gaps in sequence
        DB::table('test_slugs')->where('slug', 'popular-slug-3')->delete();
        $result2 = $this->slugGenerator->generate('Popular Slug', 'test_slugs');
        $this->assertEquals('popular-slug-3', $result2); // Should fill the gap
    }

    /** @test */
    public function generate_works_with_pages_table()
    {
        // Test with actual pages table structure
        $this->artisan('migrate'); // Ensure tables exist

        // Create some test pages
        DB::table('pages')->insert([
            'title' => 'Test Page 1',
            'slug' => 'test-page',
            'status' => 'draft',
            'author_id' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('pages')->insert([
            'title' => 'Test Page 2', 
            'slug' => 'test-page-2',
            'status' => 'draft',
            'author_id' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Generate unique slug
        $result = $this->slugGenerator->generate('Test Page', 'pages');
        $this->assertEquals('test-page-3', $result);

        // Test with exclude ID
        $result2 = $this->slugGenerator->generate('Test Page', 'pages', 1);
        $this->assertEquals('test-page', $result2);
    }

    /** @test */
    public function generate_handles_very_long_titles()
    {
        DB::statement('CREATE TEMPORARY TABLE test_slugs (id INTEGER PRIMARY KEY, slug VARCHAR(200))');

        // Create title that will generate a slug longer than 200 chars before uniqueness suffix
        $longTitle = str_repeat('Very Long Word ', 50); // This will be way over 200 chars
        
        $result = $this->slugGenerator->generate($longTitle, 'test_slugs');
        
        // Should be truncated to fit within 200 char limit
        $this->assertLessThanOrEqual(200, strlen($result));
        $this->assertMatchesRegularExpression('/^[a-z0-9-]+$/', $result);

        // Insert the result and generate another to test uniqueness with long slugs
        DB::table('test_slugs')->insert(['slug' => $result]);
        
        $result2 = $this->slugGenerator->generate($longTitle, 'test_slugs');
        $this->assertLessThanOrEqual(200, strlen($result2));
        $this->assertNotEquals($result, $result2);
    }

    /** @test */
    public function generate_with_empty_or_invalid_titles()
    {
        DB::statement('CREATE TEMPORARY TABLE test_slugs (id INTEGER PRIMARY KEY, slug VARCHAR(200))');

        // Test with titles that become empty after slugification
        $invalidTitles = [
            '',
            '   ',
            '@#$%^&*()',
            'üñīçødē',
            '---',
            '...',
        ];

        foreach ($invalidTitles as $title) {
            $result = $this->slugGenerator->generate($title, 'test_slugs');
            
            // Should still generate a valid slug (probably empty or minimal)
            $this->assertIsString($result);
            $this->assertMatchesRegularExpression('/^[a-z0-9-]*$/', $result);
        }
    }

    /** @test */
    public function exists_method_works_correctly()
    {
        DB::statement('CREATE TEMPORARY TABLE test_slugs (id INTEGER PRIMARY KEY, slug VARCHAR(200))');
        
        DB::table('test_slugs')->insert([
            ['id' => 1, 'slug' => 'existing-slug'],
            ['id' => 2, 'slug' => 'another-slug'],
        ]);

        // Use reflection to test private exists method
        $reflection = new \ReflectionClass($this->slugGenerator);
        $existsMethod = $reflection->getMethod('exists');
        $existsMethod->setAccessible(true);

        // Test existing slug
        $this->assertTrue($existsMethod->invoke($this->slugGenerator, 'existing-slug', 'test_slugs', null));
        
        // Test non-existing slug
        $this->assertFalse($existsMethod->invoke($this->slugGenerator, 'non-existing-slug', 'test_slugs', null));
        
        // Test with exclude ID (should ignore excluded record)
        $this->assertFalse($existsMethod->invoke($this->slugGenerator, 'existing-slug', 'test_slugs', 1));
        $this->assertTrue($existsMethod->invoke($this->slugGenerator, 'existing-slug', 'test_slugs', 2));
    }
}