<?php
$url = 'http://localhost/cms-backend/public/api/auth/login';
$data = json_encode([
    'email' => 'admin@cms.local',
    'password' => 'password'
]);

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, 1);
curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

if (curl_errno($ch)) {
    echo 'cURL error: ' . curl_error($ch) . PHP_EOL;
} else {
    echo "HTTP Code: $httpCode" . PHP_EOL;
    echo "Response: $response" . PHP_EOL;
    
    $responseData = json_decode($response, true);
    if (isset($responseData['token'])) {
        echo PHP_EOL . "JWT Token: " . $responseData['token'] . PHP_EOL;
    }
}

curl_close($ch);
?>