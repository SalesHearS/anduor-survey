import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEST_CODE = 'test-team-code-not-for-production';
const WRONG_CODE = 'wrong-team-code-value';
const inbox = [];
const seen = new Set();
let optionsSeen = 0;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function pngChunk(tag, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(tag), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(zlib.crc32(body) >>> 0, 0);
  return Buffer.concat([length, body, crc]);
}

function writePng(file, width, height) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const i = row + 1 + x * 3;
      raw[i] = 30 + (x % 40);
      raw[i + 1] = 90;
      raw[i + 2] = 160;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, png);
}

function handleMock(bodyText, contentType) {
  if (bodyText.length > 8 * 1024 * 1024) {
    return { ok: false, error: 'too_large', message: 'Phiếu quá lớn. / Inspection is too large.' };
  }
  if (!contentType || contentType.indexOf('text/plain') !== 0) {
    return { ok: false, error: 'invalid', message: 'Phiếu không hợp lệ. / Invalid inspection.' };
  }
  let data;
  try {
    data = JSON.parse(bodyText);
  } catch (error) {
    return { ok: false, error: 'invalid', message: 'Phiếu không hợp lệ. / Invalid inspection.' };
  }
  if (!data || typeof data.accessCode !== 'string' || data.accessCode.trim() !== TEST_CODE) {
    return { ok: false, error: 'unauthorized', message: 'Sai mã đội. / Wrong team code.' };
  }
  if (!/^[A-Za-z0-9-]{8,80}$/.test(data.submissionId || '')) {
    return { ok: false, error: 'invalid', message: 'Phiếu không hợp lệ. / Invalid inspection.' };
  }
  if (seen.has(data.submissionId)) {
    return { ok: true, duplicate: true, submissionId: data.submissionId, drive: 'skipped' };
  }
  const record = data.record;
  if (!record || typeof record !== 'object' || !/^[A-Za-z0-9_-]{4,80}$/.test(record.id || '')) {
    return { ok: false, error: 'invalid', message: 'Phiếu không hợp lệ. / Invalid inspection.' };
  }
  if (!record.fields || typeof record.fields !== 'object' || Array.isArray(record.fields)) {
    return { ok: false, error: 'invalid', message: 'Phiếu không hợp lệ. / Invalid inspection.' };
  }
  if (record.accessCode) return { ok: false, error: 'invalid', message: 'code leaked into record' };
  const photos = record.photos || [];
  if (!Array.isArray(photos)) return { ok: false, error: 'invalid', message: 'photos' };
  for (const photo of photos) {
    if (!photo || typeof photo.data !== 'string' || !/^data:image\/jpeg;base64,/.test(photo.data)) {
      return { ok: false, error: 'invalid', message: 'photo' };
    }
  }
  const signatures = record.signatures || {};
  for (const key of ['inspector', 'customer']) {
    if (signatures[key] == null || signatures[key] === '') continue;
    if (typeof signatures[key] !== 'string' || !/^data:image\/jpeg;base64,/.test(signatures[key])) {
      return { ok: false, error: 'invalid', message: 'signature' };
    }
  }
  seen.add(data.submissionId);
  inbox.push(data);
  return { ok: true, duplicate: false, submissionId: data.submissionId, id: record.id, drive: 'skipped' };
}

function checkSource() {
  const siteFiles = ['index.html', 'style.css', 'app.js', 'config.js', 'sw.js', 'manifest.webmanifest'];
  const banned = /formspree|emailjs|getform|netlify|googletagmanager|google-analytics|cdn\.jsdelivr|unpkg\.com|cdnjs\.cloudflare|fonts\.googleapis|fonts\.gstatic/i;
  for (const name of siteFiles) {
    const text = fs.readFileSync(path.join(root, name), 'utf8');
    assert(!banned.test(text), name + ' references an external service');
    assert(!text.includes('ANDUOR.Energy@gmail.com'), name + ' should not publish the mailbox address');
    assert(!text.includes(TEST_CODE), name + ' contains the test access code');
  }
  const config = fs.readFileSync(path.join(root, 'config.js'), 'utf8');
  assert(config.includes('REPLACE_ME'), 'config.js placeholder missing');
  assert(config.includes('https://script.google.com/macros/s/REPLACE_ME/exec'), 'config.js URL placeholder missing');
  const cname = fs.readFileSync(path.join(root, 'CNAME'), 'utf8').trim();
  assert(cname === 'anduor.cloud', 'CNAME must be anduor.cloud');
  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  assert(/Disallow:\s*\//.test(robots), 'robots.txt must disallow /');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert(html.includes('noindex'), 'missing noindex');
  assert(html.includes('no-referrer'), 'missing referrer policy');
  assert(html.includes("script-src 'self'"), 'CSP must keep scripts on this origin');
  assert(!html.includes('unsafe-inline'), 'CSP must not allow inline scripts or styles');
  assert(html.includes('https://script.google.com'), 'CSP must allow Apps Script');
  assert(html.includes('https://script.googleusercontent.com'), 'CSP must allow the Apps Script redirect host');
  assert(!html.includes('onclick='), 'inline handlers are not allowed');
  const gs = fs.readFileSync(path.join(root, 'apps-script/Code.gs'), 'utf8');
  assert(gs.includes("var RECIPIENT = 'ANDUOR.Energy@gmail.com';"), 'recipient must be fixed in Code.gs');
  assert(gs.includes('MailApp.sendEmail(RECIPIENT'), 'mail must use the fixed recipient');
  assert(gs.includes('ACCESS_CODE'), 'script must read the access code property');
  assert(gs.includes('CacheService'), 'missing rate-limit cache');
  assert(gs.includes('LockService'), 'missing lock');
  assert(gs.includes('function doPost'), 'missing doPost');
  assert(gs.includes('function doGet'), 'missing doGet');
  assert(!gs.includes(TEST_CODE), 'Code.gs must not contain the test code');
  assert(!/ACCESS_CODE['"]?\s*[:=]\s*['"][^'"]+['"]/.test(gs), 'Code.gs must not hardcode an access code');
  assert(!banned.test(gs), 'Code.gs references a third-party form service');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert(app.includes("Content-Type': 'text/plain;charset=utf-8'"), 'client must POST text/plain to avoid a CORS preflight');
  for (const name of ['app.js', 'sw.js', 'config.js', 'apps-script/Code.gs']) {
    const file = path.join(root, name);
    fs.accessSync(file);
  }
}

function contentTypeFor(file) {
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.webmanifest': 'application/manifest+json',
    '.png': 'image/png',
    '.txt': 'text/plain; charset=utf-8',
    '.json': 'application/json; charset=utf-8'
  };
  return types[path.extname(file)] || 'application/octet-stream';
}

function startServer() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'OPTIONS') {
      optionsSeen += 1;
      res.writeHead(405);
      res.end();
      return;
    }
    if (req.method === 'POST' && url.pathname === '/__anduor_mock') {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        const json = handleMock(body, req.headers['content-type'] || '');
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
        res.end(JSON.stringify(json));
      });
      return;
    }
    if (req.method === 'GET' && url.pathname === '/__anduor_inbox') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(inbox));
      return;
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405);
      res.end();
      return;
    }
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    const file = path.normalize(path.join(root, pathname));
    if (!file.startsWith(root + path.sep) || file.includes(`${path.sep}.git${path.sep}`)) {
      res.writeHead(403);
      res.end();
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, { 'content-type': contentTypeFor(file), 'cache-control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/local/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('Chrome not found. Set CHROME_PATH.');
}

async function newPage(browser, origin, query) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/Failed to load resource|net::ERR_|ERR_INTERNET_DISCONNECTED/.test(text)) return;
    errors.push(text);
  });
  page.on('dialog', (dialog) => dialog.accept());
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: false, hasTouch: false });
  await page.goto(origin + '/' + (query || ''), { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#checklist input');
  await page.waitForFunction(() => {
    const text = document.getElementById('savedList').textContent || '';
    return text.includes('Chưa có phiếu') || text.includes('No saved');
  });
  return { context, page, errors };
}

async function run() {
  checkSource();
  const icons = spawnSync('python3', ['tools/make_icons.py'], { cwd: root, encoding: 'utf8' });
  assert(icons.status === 0, 'icon generation failed: ' + (icons.stderr || icons.stdout));
  const dup = handleMock(JSON.stringify({
    accessCode: TEST_CODE,
    submissionId: 'unit-test-id',
    deviceId: 'device-unit-1',
    record: { id: 'AND-unit', fields: { 'Customer name': 'Unit' }, checks: { '0-0': true }, photos: [], signatures: {} }
  }), 'text/plain;charset=utf-8');
  assert(dup.ok === true && dup.duplicate === false, 'mock should accept a valid payload');
  const again = handleMock(JSON.stringify({
    accessCode: TEST_CODE,
    submissionId: 'unit-test-id',
    record: { id: 'AND-unit', fields: {}, checks: {}, photos: [], signatures: {} }
  }), 'text/plain;charset=utf-8');
  assert(again.ok === true && again.duplicate === true, 'mock should ignore a duplicate submission id');
  const denied = handleMock(JSON.stringify({ accessCode: 'not-the-team-code', submissionId: 'unit-test-id2', record: { id: 'AND-x' } }), 'text/plain');
  assert(denied.ok === false && denied.error === 'unauthorized', 'mock should reject a bad code');
  inbox.splice(0, inbox.length);

  const photoFile = path.join(root, 'test/tmp/photo-2000.png');
  writePng(photoFile, 2000, 1200);
  const server = await startServer();
  const { port } = server.address();
  const origin = 'http://127.0.0.1:' + port;
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']
  });
  const shots = path.join(root, 'test/tmp');
  try {
    const plain = await newPage(browser, origin, '');
    const csp = await plain.page.$eval('meta[http-equiv="Content-Security-Policy"]', (el) => el.content);
    assert(csp.includes("script-src 'self'"), 'CSP script-src');
    assert(!csp.includes('unsafe-inline'), 'CSP unsafe-inline');
    const robots = await plain.page.$eval('meta[name="robots"]', (el) => el.content);
    assert(robots.includes('noindex'), 'robots meta');
    const referrer = await plain.page.$eval('meta[name="referrer"]', (el) => el.content);
    assert(referrer === 'no-referrer', 'referrer meta');
    const statusText = await plain.page.$eval('#submitStatus', (el) => el.textContent);
    assert(/config\.js|placeholder/i.test(statusText), 'placeholder status: ' + statusText);
    const posts = [];
    plain.page.on('request', (request) => {
      if (request.method() === 'POST') posts.push(request.url());
    });
    await plain.page.type('#accessCode', 'blocked-code-should-not-send');
    await plain.page.evaluate(() => {
      window.ANDUOR_CONFIG.appsScriptUrl = 'https://evil.example/collect';
    });
    await plain.page.click('#btnSubmit');
    await plain.page.waitForFunction(() => document.getElementById('submitStatus').classList.contains('bad'));
    const blocked = await plain.page.$eval('#submitStatus', (el) => el.textContent);
    assert(/không hợp lệ|not allowed/i.test(blocked), 'blocked status: ' + blocked);
    assert(posts.length === 0, 'a disallowed URL must not receive a POST: ' + posts.join(','));
    const manifest = await plain.page.evaluate(async () => {
      const href = document.querySelector('link[rel="manifest"]').href;
      const response = await fetch(href);
      return response.json();
    });
    assert(manifest.display === 'standalone', 'manifest display');
    assert(manifest.icons.length >= 2, 'manifest icons');
    await plain.page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false });
    await plain.page.screenshot({ path: path.join(shots, 'desktop.png') });
    assert(plain.errors.length === 0, 'console errors on plain page:\n' + plain.errors.join('\n'));
    await plain.context.close();

    const session = await newPage(browser, origin, '?mock=1');
    const { page } = session;
    const checks = await page.$$eval('[data-check]', (els) => els.length);
    assert(checks > 80, 'checklist looks incomplete: ' + checks);
    const english = await page.$eval('#checklist', (el) => el.textContent);
    assert(english.includes('Verify site address and location'), 'missing English checklist text');
    const audit = await page.evaluate(() => {
      const selects = Array.from(document.querySelectorAll('select[data-field]'));
      const bad = selects.filter((select) => select.options[select.options.length - 1].textContent.trim() !== 'Khác / Other').map((select) => select.dataset.field);
      const photo = document.getElementById('photoCategory');
      return {
        count: selects.length,
        bad: bad,
        photoLast: photo.options[photo.options.length - 1].textContent.trim(),
        system: document.querySelector('[data-field="System type"]').innerText,
        mount: document.querySelector('[data-field="Mounting type"]').innerText,
        battery: document.getElementById('batteryNote').textContent
      };
    });
    assert(audit.count === 23, 'expected 23 data selects, got ' + audit.count);
    assert(audit.bad.length === 0, 'selects missing Khác / Other: ' + audit.bad.join(', '));
    assert(audit.photoLast === 'Khác / Other', 'photo category last option: ' + audit.photoLast);
    assert(audit.system.indexOf('Lắp mặt đất') === -1, 'ground mount must leave System type');
    assert(audit.mount.indexOf('Lắp mặt đất / Ground-mounted') !== -1, 'mounting type missing ground mount');
    assert(audit.battery.indexOf('ANDUOR không nhập pin; pin do khách hoặc bên thứ ba cấp') !== -1, 'battery sentence');
    await page.click('#tabSales');
    const salesCount = await page.$$eval('[data-check]', (els) => els.length);
    assert(salesCount === 46, 'sales checklist count ' + salesCount);
    const salesText = await page.$eval('#checklist', (el) => el.textContent);
    assert(salesText.includes('Bắt buộc') && salesText.includes('Nên có'), 'sales items are not marked');
    await page.click('#tabCto');
    const ctoCount = await page.$$eval('[data-check]', (els) => els.length);
    assert(ctoCount === 100, 'CTO checklist count ' + ctoCount);
    await page.click('#checklist input');
    const progressValue = await page.$eval('#progressBar', (el) => getComputedStyle(el).getPropertyValue('--p').trim());
    assert(progressValue && progressValue !== '0', 'progress bar did not move: ' + progressValue);
    await page.type('[data-field="Customer name"]', 'Công ty Ánh Dương');
    await page.type('[data-field="Inspector name"]', 'Lan');
    await page.select('[data-field="Project type"]', 'Hộ gia đình / Residential');
    await page.click('#btnSave');
    await page.waitForFunction(() => (document.getElementById('savedList').textContent || '').includes('Ánh Dương'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => (document.getElementById('savedList').textContent || '').includes('Ánh Dương'));
    await page.evaluate(() => document.querySelector('#savedList button').click());
    await page.waitForFunction(() => document.querySelector('[data-field="Customer name"]').value.includes('Ánh Dương'));
    const stillChecked = await page.$eval('[data-check="0-0"]', (el) => el.checked);
    assert(stillChecked, 'saved checklist tick was not restored');

    await page.select('#photoCategory', 'Công tơ điện · Electricity meter');
    const photoInput = await page.$('#photoInput');
    await photoInput.uploadFile(photoFile);
    await page.waitForSelector('#photos img');
    const photoInfo = await page.evaluate(async () => {
      const image = document.querySelector('#photos img');
      await new Promise((resolve, reject) => {
        if (image.complete && image.naturalWidth) resolve();
        else {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error('photo'));
        }
      });
      return {
        width: image.naturalWidth,
        height: image.naturalHeight,
        src: image.src.slice(0, 30),
        length: image.src.length,
        caption: image.nextSibling.textContent
      };
    });
    assert(photoInfo.src.startsWith('data:image/jpeg'), 'photo was not stored as JPEG');
    assert(photoInfo.width === 1600 && photoInfo.height === 960, 'photo was not resized to 1600px: ' + photoInfo.width + 'x' + photoInfo.height);
    assert(photoInfo.length < 520000, 'photo data URL is too large: ' + photoInfo.length);
    assert(photoInfo.caption.includes('Công tơ'), 'photo category was not kept');

    await page.$eval('#sigInspector', (el) => el.scrollIntoView({ block: 'center' }));
    const box = await (await page.$('#sigInspector')).boundingBox();
    await page.mouse.move(box.x + 24, box.y + 36);
    await page.mouse.down();
    await page.mouse.move(box.x + Math.min(box.width - 10, 220), box.y + 90, { steps: 12 });
    await page.mouse.up();
    const ink = await page.evaluate(() => {
      const canvas = document.getElementById('sigInspector');
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 16 && data[i] < 245) return true;
      }
      return false;
    });
    assert(ink, 'signature stroke was not recorded');
    await page.screenshot({ path: path.join(shots, 'mobile-filled.png') });

    await page.select('[data-field="Roof type"]', '__other__');
    await page.click('#btnSubmit');
    await page.waitForFunction(() => /nhập nội dung|choose Other/i.test(document.getElementById('submitStatus').textContent || ''));
    await page.type('.field.is-other .other-input', 'Mái tôn cũ');
    await page.evaluate((code) => { document.getElementById('accessCode').value = code; }, WRONG_CODE);
    await page.click('#btnSubmit');
    await page.waitForFunction(() => /Sai mã|Wrong team code/.test(document.getElementById('submitStatus').textContent || ''));
    assert(inbox.length === 0, 'wrong code must not be delivered');
    const queued = await page.$eval('#queueText', (el) => el.textContent);
    assert(/1/.test(queued), 'failed send should stay queued: ' + queued);

    await page.setOfflineMode(true);
    await page.evaluate((code) => { document.getElementById('accessCode').value = code; }, TEST_CODE);
    await page.click('#btnRetry');
    await page.waitForFunction(() => /Không gửi được|Could not send/.test(document.getElementById('submitStatus').textContent || ''));
    assert(inbox.length === 0, 'offline retry must not deliver');
    await page.setOfflineMode(false);
    await page.click('#btnRetry');
    await page.waitForFunction(() => /Đã gửi phiếu về ANDUOR|Sent to ANDUOR/.test(document.getElementById('submitStatus').textContent || ''));
    const sentText = await page.$eval('#submitStatus', (el) => el.textContent);
    assert(/Đã gửi|Sent/.test(sentText), 'success status: ' + sentText);
    assert(inbox.length === 1, 'expected one delivered inspection, got ' + inbox.length);
    const delivered = inbox[0];
    assert(delivered.accessCode === TEST_CODE, 'access code was not sent at the top level');
    assert(!delivered.record.accessCode, 'access code leaked into the record');
    assert(delivered.record.version === 'cto', 'version was not recorded');
    assert(String(delivered.record.versionLabel).includes('Kỹ thuật (bản CTO)'), 'version label missing');
    assert(delivered.record.fields['Customer name'] === 'Công ty Ánh Dương', 'customer name mismatch');
    assert(delivered.record.fields['Project type'] === 'Hộ gia đình / Residential', 'project type mismatch');
    assert(delivered.record.fields['Roof type'] === 'Mái tôn cũ', 'Other value was not submitted');
    assert(!JSON.stringify(delivered.record.fields).includes('__other__'), 'sentinel leaked into fields');
    assert(delivered.record.fields['Inspector name'] === 'Lan', 'inspector mismatch');
    assert(delivered.record.checks['0-0'] === true, 'checkbox was not submitted');
    assert(delivered.record.checkedItems.some((item) => item.itemEn === 'Verify site address and location'), 'checked item labels missing');
    assert(delivered.record.photos.length === 1, 'photo missing from payload');
    assert(delivered.record.photos[0].category.includes('Công tơ'), 'photo category missing');
    assert(delivered.record.photos[0].data.startsWith('data:image/jpeg;base64,'), 'payload photo is not jpeg');
    assert(/^data:image\/jpeg;base64,/.test(delivered.record.signatures.inspector), 'inspector signature missing');
    assert(delivered.record.signatures.customer == null, 'empty customer signature should be omitted');
    const queueAfter = await page.$eval('#queueText', (el) => el.textContent);
    assert(queueAfter.trim() === '', 'queue should be empty after send: ' + queueAfter);
    const sentBadge = await page.$eval('#savedList', (el) => el.textContent);
    assert(/Đã gửi|Sent/.test(sentBadge), 'saved list should mark the inspection sent');

    await page.evaluate(() => {
      window.__printed = false;
      window.print = () => { window.__printed = true; };
    });
    await page.click('#btnPdf');
    await page.waitForFunction(() => window.__printed === true);

    const covered = await page.evaluate(() => {
      const last = document.querySelector('main').lastElementChild;
      const footer = document.querySelector('footer');
      last.scrollIntoView({ block: 'end' });
      window.scrollBy(0, footer.getBoundingClientRect().height + 16);
      return {
        lastBottom: last.getBoundingClientRect().bottom,
        footerTop: footer.getBoundingClientRect().top
      };
    });
    assert(covered.lastBottom <= covered.footerTop + 1, 'last section is hidden behind the footer: ' + JSON.stringify(covered));

    const worker = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      return !!(reg && reg.active);
    });
    assert(worker, 'service worker did not activate');
    assert(optionsSeen === 0, 'browser sent a CORS preflight');
    assert(session.errors.length === 0, 'console errors:\n' + session.errors.join('\n'));
    await page.screenshot({ path: path.join(shots, 'mobile-sent.png') });
    await session.context.close();
    console.log('e2e ok');
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
