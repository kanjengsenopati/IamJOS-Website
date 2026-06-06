<?php
// Simple API Mock for testing without Laravel middleware issues
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$request_uri = $_SERVER['REQUEST_URI'];

// Mock login endpoint
if (strpos($request_uri, '/api/auth/login') !== false && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($input['email'] === 'admin@cms.local' && $input['password'] === 'password') {
        echo json_encode([
            'success' => true,
            'token' => 'mock-jwt-token-12345',
            'user' => [
                'id' => 1,
                'name' => 'Admin User',
                'email' => 'admin@cms.local',
                'roles' => ['super-admin']
            ]
        ]);
    } else {
        http_response_code(401);
        echo json_encode(['error' => 'Invalid credentials']);
    }
    exit();
}

// Mock dashboard stats
if (strpos($request_uri, '/api/dashboard/stats') !== false) {
    echo json_encode([
        'users_count' => 1,
        'posts_count' => 5,
        'pages_count' => 3,
        'media_count' => 10
    ]);
    exit();
}

// Mock test endpoint
if (strpos($request_uri, '/api/test') !== false) {
    echo json_encode([
        'status' => 'success',
        'message' => 'Mock API is working!',
        'timestamp' => date('c')
    ]);
    exit();
}

// Default response
http_response_code(404);
echo json_encode(['error' => 'Endpoint not found']);
?>