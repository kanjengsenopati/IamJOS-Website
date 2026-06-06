<?php
echo "<h3>PHP Info Debug</h3>";
echo "<p>PHP Version: " . phpversion() . "</p>";
echo "<p>Loaded Extensions: " . implode(', ', get_loaded_extensions()) . "</p>";
echo "<p>OpenSSL loaded: " . (extension_loaded('openssl') ? 'YES' : 'NO') . "</p>";
echo "<p>openssl_cipher_iv_length function: " . (function_exists('openssl_cipher_iv_length') ? 'EXISTS' : 'NOT EXISTS') . "</p>";
echo "<p>PHP INI: " . php_ini_loaded_file() . "</p>";

if (function_exists('openssl_get_cipher_methods')) {
    echo "<p>Available ciphers: " . count(openssl_get_cipher_methods()) . "</p>";
}
?>