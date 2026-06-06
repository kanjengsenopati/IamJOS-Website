# Manual Auth Testing Guide

## Prerequisites
1. Ensure database is migrated: `php artisan migrate`
2. Seed roles: `php artisan db:seed --class=RolesAndPermissionsSeeder`
3. Generate JWT secret: `php artisan jwt:secret`
4. Start the server: `php artisan serve`

## Test Endpoints

### 1. Register New User
```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com", 
    "password": "password123",
    "password_confirmation": "password123"
  }'
```

Expected: 201 status with user data and JWT token

### 2. Login with Valid Credentials
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

Expected: 200 status with user data and JWT token

### 3. Get Authenticated User Profile
```bash
# Replace YOUR_JWT_TOKEN with token from login response
curl -X GET http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Expected: 200 status with user profile data

### 4. Logout 
```bash
# Replace YOUR_JWT_TOKEN with token from login response  
curl -X POST http://localhost:8000/api/auth/logout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Expected: 200 status with logout confirmation

### 5. Test Invalid Credentials
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "wrong@example.com",
    "password": "wrongpassword"
  }'
```

Expected: 401 status with authentication error

### 6. Test Protected Endpoint Without Auth
```bash
curl -X GET http://localhost:8000/api/auth/me
```

Expected: 401 status (Unauthorized)

## Verification Checklist

- [ ] Registration creates user with bcrypt-hashed password
- [ ] Registration assigns 'viewer' role to new users  
- [ ] Valid login returns JWT token
- [ ] Invalid credentials return 401
- [ ] JWT token works for authenticated endpoints
- [ ] Logout invalidates token
- [ ] Unauthenticated requests to protected endpoints return 401
- [ ] Password is never stored in plaintext

## Database Verification

Check user was created properly:
```bash
# Connect to database and verify
SELECT id, name, email, is_active, password FROM users WHERE email = 'john@example.com';

# Check password is hashed (should start with $2y$)
# Check user has viewer role
SELECT r.name FROM model_has_roles mhr 
JOIN roles r ON r.id = mhr.role_id 
WHERE mhr.model_id = (SELECT id FROM users WHERE email = 'john@example.com');
```