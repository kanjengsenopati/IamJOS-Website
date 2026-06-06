<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Property-based tests for authentication functionality.
 * 
 * These tests validate the correctness properties defined in the design document.
 */
class AuthPropertiesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
    }

    /**
     * Property 1: Valid Credentials Issue JWT
     * 
     * **Validates: Requirements 1.2**
     * 
     * For any registered user with correct email and password, 
     * the authentication endpoint SHALL return a valid JWT token 
     * that can be used in subsequent authenticated requests.
     * 
     * @test
     */
    public function property_valid_credentials_issue_jwt()
    {
        // Generate various user scenarios
        $testCases = [
            ['name' => 'John Doe', 'email' => 'john@example.com', 'password' => 'password123'],
            ['name' => 'Jane Smith', 'email' => 'jane.smith+test@domain.co.uk', 'password' => 'MySecur3P@ssw0rd!'],
            ['name' => 'User With Numbers123', 'email' => 'user123@test-domain.org', 'password' => 'simple'],
            ['name' => '中文用户', 'email' => 'unicode@example.com', 'password' => 'Ūñīçødē123!'],
        ];

        foreach ($testCases as $userData) {
            // Create user
            $user = User::factory()->create([
                'name' => $userData['name'],
                'email' => $userData['email'],
                'password' => Hash::make($userData['password']),
            ]);

            // Attempt login with correct credentials
            $response = $this->postJson('/api/auth/login', [
                'email' => $userData['email'],
                'password' => $userData['password'],
            ]);

            // Should return valid JWT token
            $response->assertStatus(200);
            $token = $response->json('data.token');
            $this->assertNotEmpty($token);

            // Token should work for authenticated requests
            $meResponse = $this->getJson('/api/auth/me', [
                'Authorization' => 'Bearer ' . $token,
            ]);
            
            $meResponse->assertStatus(200);
            $this->assertEquals($user->id, $meResponse->json('data.user.id'));
            
            // Clean up for next iteration
            $user->delete();
        }
    }

    /**
     * Property 2: Invalid Credentials Rejected
     * 
     * **Validates: Requirements 1.3**
     * 
     * For any credential input that does not match a registered user 
     * (wrong email, wrong password, or both), the authentication endpoint 
     * SHALL return a 401 response and SHALL NOT issue a token.
     * 
     * @test
     */
    public function property_invalid_credentials_rejected()
    {
        // Create a user for testing
        $validUser = User::factory()->create([
            'email' => 'valid@example.com',
            'password' => Hash::make('validpassword'),
        ]);

        $invalidCredentials = [
            // Wrong email, correct password
            ['email' => 'wrong@example.com', 'password' => 'validpassword'],
            // Correct email, wrong password  
            ['email' => 'valid@example.com', 'password' => 'wrongpassword'],
            // Both wrong
            ['email' => 'wrong@example.com', 'password' => 'wrongpassword'],
            // Empty password
            ['email' => 'valid@example.com', 'password' => ''],
            // Empty email
            ['email' => '', 'password' => 'validpassword'],
            // Non-existent user
            ['email' => 'nonexistent@example.com', 'password' => 'anypassword'],
            // Case sensitivity test
            ['email' => 'VALID@EXAMPLE.COM', 'password' => 'validpassword'],
        ];

        foreach ($invalidCredentials as $credentials) {
            $response = $this->postJson('/api/auth/login', $credentials);
            
            // Should return 401 or 422 (validation error)
            $this->assertContains($response->status(), [401, 422]);
            
            // Should NOT contain a token
            $this->assertNull($response->json('data.token'));
        }
    }

    /**
     * Property 3: Passwords Stored as Bcrypt Hashes
     * 
     * **Validates: Requirements 1.5**
     * 
     * For any password string submitted during registration, 
     * the value stored in the users.password column SHALL be a bcrypt hash 
     * and SHALL NOT equal the plaintext input.
     * 
     * @test
     */
    public function property_passwords_stored_as_bcrypt_hashes()
    {
        $testPasswords = [
            'simplepass',
            'ComplexP@ssw0rd123!',
            'verylongpasswordwithmanydifferentcharactersandnumbers123456789',
            '!@#$%^&*()_+-=[]{}|;:,.<>?',
            'Ūñīçødē123!@#',
            '12345678', // minimum length
            str_repeat('a', 255), // very long password
        ];

        foreach ($testPasswords as $password) {
            $userData = [
                'name' => 'Test User',
                'email' => "test.{$password}.user@example.com",
                'password' => $password,
                'password_confirmation' => $password,
            ];

            $response = $this->postJson('/api/auth/register', $userData);
            
            if ($response->status() === 201) { // Valid registration
                $user = User::where('email', $userData['email'])->first();
                
                // Password should NOT equal plaintext
                $this->assertNotEquals($password, $user->password);
                
                // Should be bcrypt hash (starts with $2y$)
                $this->assertStringStartsWith('$2y$', $user->password);
                
                // Should be verifiable with Hash::check
                $this->assertTrue(Hash::check($password, $user->password));
                
                // Hash should be of expected length (60 characters for bcrypt)
                $this->assertEquals(60, strlen($user->password));
            }
        }
    }

    /**
     * Property 4: Token Invalidation on Logout
     * 
     * **Validates: Requirements 1.4**
     * 
     * When a user logs out, the User_Manager SHALL invalidate the active JWT token.
     * 
     * @test
     */
    public function property_token_invalidation_on_logout()
    {
        $users = [
            User::factory()->create(['email' => 'user1@example.com']),
            User::factory()->create(['email' => 'user2@example.com']),
            User::factory()->create(['email' => 'user3@example.com']),
        ];

        foreach ($users as $user) {
            // Login to get token
            $token = auth('api')->login($user);
            
            // Verify token works
            $response = $this->getJson('/api/auth/me', [
                'Authorization' => 'Bearer ' . $token,
            ]);
            $response->assertStatus(200);
            
            // Logout
            $logoutResponse = $this->postJson('/api/auth/logout', [], [
                'Authorization' => 'Bearer ' . $token,
            ]);
            $logoutResponse->assertStatus(200);
            
            // Token should no longer work
            $response = $this->getJson('/api/auth/me', [
                'Authorization' => 'Bearer ' . $token,
            ]);
            $response->assertStatus(401);
        }
    }

    /**
     * Property 5: Unauthenticated Access to Protected Endpoints
     * 
     * **Validates: Requirements 1.6**
     * 
     * When an unauthenticated request accesses a protected API endpoint, 
     * the API Gateway SHALL return a 401 Unauthorized response.
     * 
     * @test
     */
    public function property_unauthenticated_access_returns_401()
    {
        $protectedEndpoints = [
            ['method' => 'GET', 'url' => '/api/auth/me'],
            ['method' => 'POST', 'url' => '/api/auth/logout'],
            ['method' => 'POST', 'url' => '/api/auth/refresh'],
            ['method' => 'GET', 'url' => '/api/users'],
            ['method' => 'POST', 'url' => '/api/users'],
            ['method' => 'GET', 'url' => '/api/pages'],
            ['method' => 'POST', 'url' => '/api/pages'],
            ['method' => 'GET', 'url' => '/api/posts'],
            ['method' => 'POST', 'url' => '/api/posts'],
            ['method' => 'GET', 'url' => '/api/menus'],
            ['method' => 'POST', 'url' => '/api/menus'],
            ['method' => 'GET', 'url' => '/api/media'],
            ['method' => 'POST', 'url' => '/api/media'],
            ['method' => 'GET', 'url' => '/api/homepage'],
            ['method' => 'PUT', 'url' => '/api/homepage'],
            ['method' => 'GET', 'url' => '/api/dashboard/stats'],
        ];

        foreach ($protectedEndpoints as $endpoint) {
            // Test without any authorization header
            $response = $this->json($endpoint['method'], $endpoint['url']);
            $this->assertEquals(401, $response->status(), 
                "Endpoint {$endpoint['method']} {$endpoint['url']} should return 401 without auth");
            
            // Test with invalid token
            $response = $this->json($endpoint['method'], $endpoint['url'], [], [
                'Authorization' => 'Bearer invalid-token-12345',
            ]);
            $this->assertEquals(401, $response->status(),
                "Endpoint {$endpoint['method']} {$endpoint['url']} should return 401 with invalid token");
            
            // Test with malformed header
            $response = $this->json($endpoint['method'], $endpoint['url'], [], [
                'Authorization' => 'InvalidFormat token',
            ]);
            $this->assertEquals(401, $response->status(),
                "Endpoint {$endpoint['method']} {$endpoint['url']} should return 401 with malformed auth header");
        }
    }
}