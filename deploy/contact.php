<?php
// Endpoint de contacto para el sitio estático (reemplaza /api/contact).
// Envía el correo vía la API de Resend. La clave vive en contact-config.php
// (idealmente fuera del webroot).

header('Content-Type: application/json; charset=utf-8');

function fail($code, $msg) {
  http_response_code($code);
  echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
  exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
  fail(405, 'Método no permitido');
}

// Config: primero fuera del webroot, luego junto al script.
$cfg = null;
foreach ([dirname(__DIR__) . '/contact-config.php', __DIR__ . '/contact-config.php'] as $p) {
  if (is_file($p)) { $cfg = require $p; break; }
}
if (!is_array($cfg) || empty($cfg['key'])) {
  fail(500, 'Configuración de correo ausente');
}
$KEY  = $cfg['key'];
$FROM = $cfg['from'] ?? 'onboarding@resend.dev';
$TO   = $cfg['to']   ?? 'linamaria@laborativo.com';
$TO   = is_array($TO) ? array_values($TO) : [$TO];

$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) fail(400, 'Body inválido');

$nombre   = trim($body['nombre']   ?? '');
$email    = trim($body['email']    ?? '');
$telefono = trim($body['telefono'] ?? '');
$empresa  = trim($body['empresa']  ?? '');
$mensaje  = trim($body['mensaje']  ?? '');

if ($nombre === '' || $email === '' || $mensaje === '') fail(400, 'Nombre, email y mensaje son obligatorios');
if (!preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email)) fail(400, 'Email inválido');
if ($telefono !== '' && !preg_match('/^[0-9]+$/', $telefono)) fail(400, 'El teléfono solo debe contener números');

$e = function ($v) { return htmlspecialchars($v, ENT_QUOTES, 'UTF-8'); };

$subject = "Quicklink — Mensaje de $nombre";

$lines = ["Nombre: $nombre", "Email: $email"];
if ($telefono !== '') $lines[] = "Teléfono: $telefono";
if ($empresa !== '')  $lines[] = "Empresa: $empresa";
$lines[] = '';
$lines[] = $mensaje;
$text = implode("\n", $lines);

$html = '<div style="font-family: -apple-system, BlinkMacSystemFont, \'Segoe UI\', sans-serif; color: #0a0a0a; line-height: 1.5;">'
  . '<h2 style="margin: 0 0 16px;">Nuevo contacto desde Quicklink</h2>'
  . '<p style="margin: 0 0 4px;"><strong>Nombre:</strong> ' . $e($nombre) . '</p>'
  . '<p style="margin: 0 0 4px;"><strong>Email:</strong> ' . $e($email) . '</p>'
  . ($telefono !== '' ? '<p style="margin: 0 0 4px;"><strong>Teléfono:</strong> ' . $e($telefono) . '</p>' : '')
  . ($empresa !== ''  ? '<p style="margin: 0 0 4px;"><strong>Empresa:</strong> ' . $e($empresa) . '</p>' : '')
  . '<p style="margin: 16px 0 4px;"><strong>Mensaje:</strong></p>'
  . '<p style="margin: 0; white-space: pre-line;">' . $e($mensaje) . '</p>'
  . '</div>';

$payload = json_encode([
  'from'     => "Quicklink <$FROM>",
  'to'       => $TO,
  'reply_to' => $email,
  'subject'  => $subject,
  'text'     => $text,
  'html'     => $html,
], JSON_UNESCAPED_UNICODE);

$res = false;
$status = 0;
if (function_exists('curl_init')) {
  $ch = curl_init('https://api.resend.com/emails');
  curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => $payload,
    CURLOPT_HTTPHEADER     => ['Authorization: Bearer ' . $KEY, 'Content-Type: application/json'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 20,
  ]);
  $res = curl_exec($ch);
  $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
  $cerr = curl_error($ch);
  curl_close($ch);
  if ($res === false) fail(500, 'No se pudo conectar con el proveedor de correo' . ($cerr ? ": $cerr" : ''));
} else {
  $ctx = stream_context_create(['http' => [
    'method'        => 'POST',
    'header'        => "Authorization: Bearer $KEY\r\nContent-Type: application/json\r\n",
    'content'       => $payload,
    'timeout'       => 20,
    'ignore_errors' => true,
  ]]);
  $res = @file_get_contents('https://api.resend.com/emails', false, $ctx);
  if (isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m)) $status = (int) $m[1];
  if ($res === false) fail(500, 'No se pudo conectar con el proveedor de correo');
}

$data = json_decode($res, true);
if ($status >= 200 && $status < 300) {
  echo json_encode(['ok' => true, 'id' => is_array($data) ? ($data['id'] ?? null) : null], JSON_UNESCAPED_UNICODE);
} else {
  $msg = is_array($data) ? ($data['message'] ?? ($data['name'] ?? 'Error al enviar')) : 'Error al enviar';
  fail(500, is_string($msg) ? $msg : 'Error al enviar');
}
