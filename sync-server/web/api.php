<?php
// ShareCycle sync relay. Stores one end-to-end encrypted blob per share and sends an
// empty push ("something changed") to subscribed partners. It never sees the key, which
// lives only in the share link's #fragment, so it cannot read any cycle data.
declare(strict_types=1);
ini_set('display_errors', '0');

const MAX_BODY = 32768;        // bytes per request
const MAX_SUBS = 5;            // devices per share
const MAX_NEW_PER_DAY = 20;    // new shares per IP and day
const PUSH_GAP = 600;          // at most one push per share in 10 minutes
const KEEP_DAYS = 400;         // unused shares are removed after this
const PUSH_HOSTS = '/^(web\.push\.apple\.com|[a-z0-9.-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com)$/';

$DATA = getenv('SC_DATA') ?: dirname(__DIR__) . '/data';
$ORIGIN = getenv('SC_ORIGIN') ?: 'https://sharecycleapp.netlify.app';
// The data folder sits beside the web root; block it as well, in case another domain maps above it.
if (!is_dir($DATA)) mkdir($DATA, 0700, true);
if (!is_file("$DATA/.htaccess")) file_put_contents("$DATA/.htaccess", "Require all denied\n");

header('Access-Control-Allow-Origin: ' . $ORIGIN);
header('Vary: Origin');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json');

function out(int $code, array $body): never { http_response_code($code); echo json_encode($body); exit; }
function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function str(array $a, string $k, string $re): string {
    $v = $a[$k] ?? null;
    if (!is_string($v) || !preg_match($re, $v)) out(400, ['error' => $k]);
    return $v;
}
/** Run $fn on the share's record under an exclusive lock; a returned array is saved. */
function withShare(string $id, callable $fn): mixed {
    global $DATA;
    $f = fopen("$DATA/s_$id.json", 'c+');
    if (!$f || !flock($f, LOCK_EX)) out(500, ['error' => 'storage']);
    $rec = json_decode((string)stream_get_contents($f), true) ?: null;
    [$new, $ret] = $fn($rec);
    if ($new !== null) {
        rewind($f); ftruncate($f, 0);
        if (fwrite($f, json_encode($new)) === false) out(500, ['error' => 'storage']);
        fflush($f);
    }
    flock($f, LOCK_UN); fclose($f);
    return $ret;
}
function vapid(): array {
    global $DATA;
    $file = "$DATA/vapid.json";
    $lock = fopen("$DATA/vapid.lock", 'c'); flock($lock, LOCK_EX);
    $v = is_file($file) ? json_decode((string)file_get_contents($file), true) : null;
    if (!$v) {
        $k = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);
        if (!$k || !openssl_pkey_export($k, $pem)) out(500, ['error' => 'vapid']);
        $ec = openssl_pkey_get_details($k)['ec'];
        $v = ['pem' => $pem, 'pub' => b64u("\x04" . str_pad($ec['x'], 32, "\0", STR_PAD_LEFT) . str_pad($ec['y'], 32, "\0", STR_PAD_LEFT))];
        file_put_contents($file, json_encode($v)); chmod($file, 0600);
    }
    flock($lock, LOCK_UN);
    return $v;
}
function jwt(string $aud): string {
    global $ORIGIN;
    $msg = b64u('{"typ":"JWT","alg":"ES256"}') . '.' . b64u(json_encode(['aud' => $aud, 'exp' => time() + 43200, 'sub' => $ORIGIN], JSON_UNESCAPED_SLASHES));
    openssl_sign($msg, $der, vapid()['pem'], OPENSSL_ALGO_SHA256);
    // DER SEQUENCE(INTEGER r, INTEGER s) -> raw r||s
    $rl = ord($der[3]); $r = substr($der, 4, $rl); $s = substr($der, 6 + $rl);
    $fix = fn($x) => str_pad(ltrim($x, "\0"), 32, "\0", STR_PAD_LEFT);
    return $msg . '.' . b64u($fix($r) . $fix($s));
}
/** Returns the HTTP status of the push service. No payload: nothing to leak. */
function push(string $endpoint): int {
    $p = parse_url($endpoint);
    $c = curl_init($endpoint);
    curl_setopt_array($c, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 8, CURLOPT_FOLLOWLOCATION => false, CURLOPT_HTTPHEADER => [
            'TTL: 259200', 'Urgency: normal', 'Topic: sharecycle', 'Content-Length: 0',
            'Authorization: vapid t=' . jwt("https://{$p['host']}") . ', k=' . vapid()['pub']]]);
    curl_exec($c); $code = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE); curl_close($c);
    return $code;
}
function countNew(): void {
    global $DATA;
    $day = gmdate('Ymd');
    foreach (glob("$DATA/n_*") ?: [] as $f) if (!str_starts_with(basename($f), "n_$day")) @unlink($f);
    foreach (glob("$DATA/s_*.json") ?: [] as $f) if (filemtime($f) < time() - KEEP_DAYS * 86400) @unlink($f);
    // Daily keyed hash instead of the address itself.
    $f = fopen("$DATA/n_{$day}_" . substr(hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', vapid()['pem'] . $day), 0, 24), 'c+');
    flock($f, LOCK_EX); $n = (int)stream_get_contents($f) + 1;
    rewind($f); ftruncate($f, 0); fwrite($f, (string)$n); fclose($f);
    if ($n > MAX_NEW_PER_DAY) out(429, ['error' => 'limit']);
}

$ID = '/^[A-Za-z0-9_-]{22}$/D'; $TOK = '/^[A-Za-z0-9_-]{43}$/D';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (isset($_GET['vapid'])) out(200, ['key' => vapid()['pub']]);
    $id = str($_GET, 'id', $ID);
    $file = "$DATA/s_$id.json";
    $rec = null;
    if (is_file($file)) { $h = fopen($file, 'r'); flock($h, LOCK_SH); $rec = json_decode((string)stream_get_contents($h), true); fclose($h); }
    if (!$rec) out(404, ['error' => 'unknown']);
    if (!empty($rec['gone'])) out(410, ['error' => 'gone']);
    out(200, ['data' => $rec['data'], 'at' => $rec['at']]);
}
// Bodies are sent as text/plain, so browsers need no CORS preflight.
if ($method !== 'POST' || ($_SERVER['HTTP_ORIGIN'] ?? '') !== $ORIGIN) out(403, ['error' => 'origin']);
$raw = (string)file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if (strlen($raw) > MAX_BODY) out(413, ['error' => 'size']);
$in = json_decode($raw, true);
if (!is_array($in)) out(400, ['error' => 'json']);
$id = str($in, 'id', $ID);
$exists = is_file("$DATA/s_$id.json");

switch ($in['do'] ?? '') {
    case 'put': // owner: create or replace the encrypted blob
        $tok = str($in, 'tok', $TOK); $data = str($in, 'data', '/^[A-Za-z0-9_-]{40,24000}$/D');
        if (!$exists) countNew();
        $subs = withShare($id, function ($r) use ($tok, $data, $in) {
            $h = hash('sha256', $tok);
            if ($r && !hash_equals($r['tok'], $h)) return [null, 403];
            if ($r && !empty($r['gone'])) return [null, 410];
            $r ??= ['tok' => $h, 'subs' => [], 'pushed' => 0];
            $r['data'] = $data; $r['at'] = time();
            $send = !empty($in['notify']) && $r['subs'] && time() - $r['pushed'] >= PUSH_GAP;
            if ($send) $r['pushed'] = time();
            return [$r, $send ? $r['subs'] : []];
        });
        if (is_int($subs)) out($subs, ['error' => $subs === 410 ? 'gone' : 'token']);
        $dead = array_values(array_filter($subs, fn($e) => in_array(push($e), [404, 410], true)));
        if ($dead) withShare($id, function ($r) use ($dead) {
            if (!$r || !empty($r['gone'])) return [null, null];
            $r['subs'] = array_values(array_diff($r['subs'], $dead)); return [$r, null];
        });
        out(200, ['ok' => true, 'pushed' => count($subs) - count($dead)]);
    case 'del': // owner: stop sharing — drops data and subscriptions, keeps only a marker
        $tok = str($in, 'tok', $TOK);
        if (!$exists) out(200, ['ok' => true]);
        $code = withShare($id, fn($r) => $r && hash_equals($r['tok'], hash('sha256', $tok))
            ? [['tok' => $r['tok'], 'gone' => true], 200] : [null, 403]);
        out($code, $code === 200 ? ['ok' => true] : ['error' => 'token']);
    case 'sub':
    case 'unsub': // partner device
        $e = str($in, 'endpoint', '/^https:\/\/[^\s"\\\\]{10,1000}$/D');
        $p = parse_url($e);
        if (!$p || isset($p['port']) || isset($p['user']) || !preg_match(PUSH_HOSTS, $p['host'] ?? '')) out(400, ['error' => 'endpoint']);
        if (!$exists) out(404, ['error' => 'unknown']);
        $add = $in['do'] === 'sub';
        $code = withShare($id, function ($r) use ($e, $add) {
            if (!$r) return [null, 404];
            if (!empty($r['gone'])) return [null, 410];
            $s = array_values(array_diff($r['subs'], [$e]));
            if ($add) $s[] = $e;
            $r['subs'] = array_slice($s, -MAX_SUBS);
            return [$r, 200];
        });
        out($code, $code === 200 ? ['ok' => true] : ['error' => 'unknown']);
}
out(400, ['error' => 'do']);
