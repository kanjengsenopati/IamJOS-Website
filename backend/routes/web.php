<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/debug', function () {
    $info = [
        'php_version' => phpversion(),
        'loaded_extensions' => get_loaded_extensions(),
        'openssl_loaded' => extension_loaded('openssl'),
        'openssl_cipher_iv_length_exists' => function_exists('openssl_cipher_iv_length'),
        'php_ini_file' => php_ini_loaded_file(),
        'message' => 'Backend API is working!',
        'timestamp' => now()->toISOString()
    ];
    
    if (function_exists('openssl_get_cipher_methods')) {
        $info['cipher_methods_count'] = count(openssl_get_cipher_methods());
    }
    
    return response()->json($info, 200, [], JSON_PRETTY_PRINT);
});

Route::get('/api/test', function () {
    return response()->json([
        'status' => 'success',
        'message' => 'Backend API is accessible from frontend!',
        'timestamp' => now()->toISOString(),
        'cors_working' => true
    ]);
});
