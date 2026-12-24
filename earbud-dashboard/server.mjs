import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 4173;
const DEVICE_MAC = '24DF17A0C427';

function runPowerShell(script) {
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded],
      { timeout: 15000 },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(stderr || err.message));
          return;
        }
        resolve(stdout.trim());
      }
    );
  });
}

async function getEarbudStatus() {
  const ps = `
$ErrorActionPreference = 'SilentlyContinue'
$devs = Get-PnpDevice | Where-Object { $_.InstanceId -match '${DEVICE_MAC}' }
$main = $devs | Where-Object { $_.InstanceId -match '^BTHENUM\\\\DEV_${DEVICE_MAC}' } | Select-Object -First 1
$connected = $false
if ($main) {
  $prop = Get-PnpDeviceProperty -InstanceId $main.InstanceId -KeyName 'DEVPKEY_Device_IsConnected'
  if ($prop) { $connected = [bool]$prop.Data }
}
$battery = $null
$profiles = @()
foreach ($d in $devs) {
  if ($d.Present) {
    $profiles += [PSCustomObject]@{ name = $d.FriendlyName; class = $d.Class; status = $d.Status }
  }
  $bat = Get-PnpDeviceProperty -InstanceId $d.InstanceId -KeyName '{104EA319-6EE2-4701-BD47-8DDBF425BBE5} 2'
  if ($bat -and $null -ne $bat.Data) { $battery = [int]$bat.Data }
}
[PSCustomObject]@{
  deviceName = 'boAt Airdopes 141 Elite ANC'
  mac = '24:DF:17:A0:C4:27'
  connected = $connected
  battery = $battery
  profiles = $profiles
  timestamp = (Get-Date).ToString('o')
} | ConvertTo-Json -Depth 4
`;
  const raw = await runPowerShell(ps);
  return JSON.parse(raw);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);

  if (url.pathname === '/api/status' && req.method === 'GET') {
    try {
      const data = await getEarbudStatus();
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  if (url.pathname === '/' || url.pathname === '/index.html') {
    const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not Found');
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`boAt Airdopes 141 Elite ANC dashboard running at http://127.0.0.1:${PORT}`);
});
