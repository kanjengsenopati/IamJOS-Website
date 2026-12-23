<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Exceptions\UnauthorizedException;

class AuthService
{
    /**
     * Register a new user, assign default 'viewer' role, and return user + token.
     *
     * @param  array<string, mixed>  $data
     * @return array{user: User, token: string}
     */
    public function register(array $data): array
    {
        $user = User::create([
            'name'      => $data['name'],
            'email'     => $data['email'],
            'password'  => Hash::make($data['password']),
            'is_active' => true,
        ]);

        $user->assignRole('viewer');

        /** @var string $token */
        $token = auth('api')->login($user);

        return ['user' => $user, 'token' => $token];
    }

    /**
     * Attempt to log in with email / password. Returns user, token, and TTL.
     *
     * @return array{user: User, token: string, expires_in: int}
     *
     * @throws UnauthorizedException
     */
    public function login(string $email, string $password): array
    {
        $token = auth('api')->attempt(['email' => $email, 'password' => $password]);

        if (! $token) {
            throw new \Illuminate\Auth\AuthenticationException('Invalid credentials.');
        }

        /** @var User $user */
        $user = auth('api')->user();

        if (! $user->is_active) {
            auth('api')->logout();
            throw new \Illuminate\Auth\AuthenticationException('Account is inactive.');
        }

        $expiresIn = auth('api')->factory()->getTTL() * 60;

        return [
            'user'       => $user,
            'token'      => $token,
            'expires_in' => $expiresIn,
        ];
    }

    /**
     * Invalidate the current JWT token.
     */
    public function logout(): void
    {
        auth('api')->logout();
    }

    /**
     * Refresh the current JWT token and return the new token.
     *
     * @return array{token: string}
     */
    public function refresh(): array
    {
        return ['token' => auth('api')->refresh()];
    }

    /**
     * Return the currently authenticated user.
     */
    public function me(): User
    {
        /** @var User $user */
        $user = auth('api')->user();

        return $user;
    }
}
