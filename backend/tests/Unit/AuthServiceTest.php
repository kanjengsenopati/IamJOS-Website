<?php

namespace Tests\Unit;

use App\Models\User;
use App\Services\AuthService;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthServiceTest extends TestCase
{
    use RefreshDatabase;

    private AuthService $authService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->authService = new AuthService();
        $this->seed(\Database\Seeders\RolesAndPermissionsSeeder::class);
    }

    /** @test */
    public function it_can_register_a_user_and_assign_viewer_role()
    {
        $userData = [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => 'password123',
        ];

        $result = $this->authService->register($userData);

        // Assert return structure
        $this->assertArrayHasKey('user', $result);
        $this->assertArrayHasKey('token', $result);
        $this->assertInstanceOf(User::class, $result['user']);
        $this->assertIsString($result['token']);

        // Assert user data
        $user = $result['user'];
        $this->assertEquals('John Doe', $user->name);
        $this->assertEquals('john@example.com', $user->email);
        $this->assertTrue($user->is_active);

        // Assert password is hashed
        $this->assertNotEquals('password123', $user->password);
        $this->assertTrue(Hash::check('password123', $user->password));

        // Assert user has viewer role
        $this->assertTrue($user->hasRole('viewer'));

        // Assert user exists in database
        $this->assertDatabaseHas('users', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'is_active' => true,
        ]);
    }

    /** @test */
    public function it_can_login_with_valid_credentials()
    {
        $user = User::factory()->create([
            'email' => 'john@example.com',
            'password' => Hash::make('password123'),
        ]);

        $result = $this->authService->login('john@example.com', 'password123');

        // Assert return structure
        $this->assertArrayHasKey('user', $result);
        $this->assertArrayHasKey('token', $result);
        $this->assertArrayHasKey('expires_in', $result);

        // Assert user data
        $this->assertEquals($user->id, $result['user']->id);
        $this->assertEquals('john@example.com', $result['user']->email);

        // Assert token is valid
        $this->assertIsString($result['token']);
        $this->assertNotEmpty($result['token']);

        // Assert expires_in is an integer
        $this->assertIsInt($result['expires_in']);
        $this->assertGreaterThan(0, $result['expires_in']);
    }

    /** @test */
    public function it_throws_exception_for_invalid_credentials()
    {
        $user = User::factory()->create([
            'email' => 'john@example.com',
            'password' => Hash::make('password123'),
        ]);

        // Test wrong password
        $this->expectException(AuthenticationException::class);
        $this->expectExceptionMessage('Invalid credentials.');
        $this->authService->login('john@example.com', 'wrongpassword');
    }

    /** @test */
    public function it_throws_exception_for_nonexistent_user()
    {
        $this->expectException(AuthenticationException::class);
        $this->expectExceptionMessage('Invalid credentials.');
        $this->authService->login('nonexistent@example.com', 'password123');
    }

    /** @test */
    public function it_can_logout_authenticated_user()
    {
        $user = User::factory()->create();
        $token = auth('api')->login($user);

        // Verify user is authenticated
        $this->assertNotNull(auth('api')->user());

        $this->authService->logout();

        // After logout, user should not be authenticated
        $this->assertNull(auth('api')->user());
    }

    /** @test */
    public function it_can_refresh_jwt_token()
    {
        $user = User::factory()->create();
        $originalToken = auth('api')->login($user);

        $result = $this->authService->refresh();

        // Assert return structure
        $this->assertArrayHasKey('token', $result);
        $this->assertIsString($result['token']);
        
        // New token should be different from original
        $this->assertNotEquals($originalToken, $result['token']);
    }

    /** @test */
    public function it_can_get_authenticated_user()
    {
        $user = User::factory()->create([
            'name' => 'John Doe',
            'email' => 'john@example.com',
        ]);
        auth('api')->login($user);

        $authenticatedUser = $this->authService->me();

        $this->assertInstanceOf(User::class, $authenticatedUser);
        $this->assertEquals($user->id, $authenticatedUser->id);
        $this->assertEquals('John Doe', $authenticatedUser->name);
        $this->assertEquals('john@example.com', $authenticatedUser->email);
    }

    /** @test */
    public function password_is_always_hashed_with_bcrypt()
    {
        $passwords = ['password123', 'short', 'verylongpasswordwithmanycharacters', '!@#$%^&*()'];

        foreach ($passwords as $password) {
            $userData = [
                'name' => 'Test User',
                'email' => "test{$password}@example.com",
                'password' => $password,
            ];

            $result = $this->authService->register($userData);
            $user = $result['user'];

            // Password should be hashed (not plaintext)
            $this->assertNotEquals($password, $user->password);
            
            // Should start with bcrypt identifier
            $this->assertStringStartsWith('$2y$', $user->password);
            
            // Should be verifiable with Hash::check
            $this->assertTrue(Hash::check($password, $user->password));
        }
    }

    /** @test */
    public function newly_registered_users_are_active_by_default()
    {
        $userData = [
            'name' => 'Active User',
            'email' => 'active@example.com',
            'password' => 'password123',
        ];

        $result = $this->authService->register($userData);
        $user = $result['user'];

        $this->assertTrue($user->is_active);
        $this->assertDatabaseHas('users', [
            'email' => 'active@example.com',
            'is_active' => true,
        ]);
    }
}