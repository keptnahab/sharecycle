<?php
// kuehbandner.eu hosts the ShareCycle relay (api.php). Every other address keeps leading to
// Michael's website. The rewrite rule is written on first use, so one upload is enough.
$rules = "RewriteEngine On\nRewriteBase /\nRewriteCond %{REQUEST_FILENAME} !-f\nRewriteRule ^ index.php [L]\n";
if (@file_get_contents(__DIR__ . '/.htaccess') !== $rules) file_put_contents(__DIR__ . '/.htaccess', $rules);
$path = $_SERVER['REQUEST_URI'] ?? '/';
if (!preg_match('#^/[^/\\\\\r\n]#', $path)) $path = '/';
header('Location: https://amazinglighting.design' . $path, true, 302);
