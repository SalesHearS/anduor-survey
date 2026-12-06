/**
 * ANDUOR survey receiver.
 *
 * Deploy as a web app while signed in as ANDUOR.Energy@gmail.com:
 *   Execute as: Me (USER_DEPLOYING)
 *   Who has access: Anyone (ANYONE_ANONYMOUS)
 *
 * Script properties (Project settings → Script properties), never commit these:
 *   ACCESS_CODE       required, at least 10 characters, the team code
 *   DRIVE_FOLDER_ID   optional. A Drive folder id in this same account,
 *                     or AUTO to create "ANDUOR Khảo sát hiện trường" once.
 *                     Leave unset to email only.
 *
 * POST body is JSON sent as text/plain (so browsers skip the CORS preflight
 * Apps Script cannot answer). The response is JSON.
 *
 * Success: { ok:true, duplicate:false, submissionId, id, drive:"saved"|"skipped"|"failed" }
 * Duplicate retry within 6 hours: { ok:true, duplicate:true, submissionId, drive:"skipped" }
 * Failure: { ok:false, error, message }
 *   error is one of: unauthorized, invalid, too_large, rate_limited,
 *   not_configured, quota, server_error
 *
 * The recipient is fixed. Nothing in the POST body can change who receives mail.
 * The access code is never copied into the email or the Drive archive.
 */
var RECIPIENT = 'ANDUOR.Energy@gmail.com';
var MAX_BODY_CHARS = 8 * 1024 * 1024;
var MAX_PHOTOS = 12;
var MAX_IMAGE_BYTES = 1200 * 1024;
var MAX_TOTAL_BYTES = 12 * 1024 * 1024;
var MAX_FIELDS = 80;
var MAX_FIELD_KEY = 80;
var MAX_FIELD_VALUE = 4000;
var MAX_CHECKS = 400;
var MAX_CHECKED_ITEMS = 400;
var MIN_CODE_LENGTH = 10;
var RATE_WINDOW_SEC = 600;
var RATE_MAX_GLOBAL = 30;
var RATE_MAX_DEVICE = 8;
var DEDUPE_TTL_SEC = 21600;

var MSG = {
  unauthorized: 'Sai mã đội. / Wrong team code.',
  invalid: 'Phiếu không hợp lệ. / Invalid inspection.',
  tooLarge: 'Phiếu quá lớn. / Inspection is too large.',
  rate: 'Đang gửi quá nhiều. Thử lại sau. / Too many submissions. Try again later.',
  notConfigured: 'Máy chủ chưa đặt mã đội. / Server access code is not set.',
  quota: 'Hết hạn mức email trong hôm nay. / Email quota is used up for today.',
  server: 'Máy chủ gặp lỗi. / Server error.'
};

var FIELD_LABELS = {
  'Customer name': ['Tên khách hàng', 'Customer name'],
  'Contact number': ['Số điện thoại', 'Contact number'],
  'Visit date': ['Ngày khảo sát', 'Visit date'],
  'Inspector name': ['Người khảo sát', 'Inspector name'],
  'Building type': ['Loại công trình', 'Building type'],
  'Number of floors': ['Số tầng', 'Number of floors'],
  'Purpose': ['Mục đích lắp đặt', 'Purpose'],
  'Project type': ['Loại dự án', 'Project type'],
  'System type': ['Loại hệ thống', 'System type'],
  'Mounting type': ['Hình thức lắp', 'Mounting type'],
  'Battery wish': ['Nhu cầu pin lưu trữ', 'Battery wish'],
  'Existing system': ['Hệ thống điện mặt trời hiện hữu', 'Existing system'],
  'Site address': ['Địa chỉ công trình', 'Site address'],
  'GPS / location': ['Tọa độ GPS / vị trí tham chiếu', 'GPS / location reference'],
  'Roof area': ['Chiều dài × rộng mái', 'Roof length × width'],
  'Roof type': ['Loại mái', 'Roof type'],
  'Roof condition': ['Tình trạng mái', 'Roof condition'],
  'Roof access': ['Lối tiếp cận mái', 'Roof access'],
  'Supply phase': ['Nguồn điện', 'Supply phase'],
  'Sanctioned load': ['Công suất đăng ký', 'Sanctioned load'],
  'Monthly consumption': ['Điện tiêu thụ hằng tháng', 'Monthly consumption'],
  'Tariff type': ['Biểu giá điện EVN', 'Tariff type'],
  'Meter type': ['Loại công tơ EVN', 'Meter type'],
  'Main breaker type': ['Loại aptomat tổng', 'Main breaker type'],
  'Main breaker rating': ['Dòng định mức aptomat tổng', 'Main breaker rating'],
  'Solar capacity': ['Công suất điện mặt trời đề xuất', 'Proposed solar capacity'],
  'Panel rating / quantity': ['Công suất / số lượng tấm pin', 'Panel rating / quantity'],
  'Inverter': ['Hãng / công suất inverter', 'Inverter make / capacity'],
  'Panel direction': ['Hướng tấm pin', 'Panel direction'],
  'Compass bearing': ['Góc la bàn Bắc thực', 'Compass bearing'],
  'Tilt angle': ['Góc nghiêng', 'Tilt angle'],
  'Cable distance': ['Chiều dài cáp ước tính', 'Approx. cable distance'],
  'Cable route type': ['Tuyến đi cáp', 'Cable route type'],
  'Inverter location': ['Vị trí đặt inverter đề xuất', 'Proposed inverter location'],
  'Monitoring connectivity': ['Wi-Fi / internet để giám sát', 'Monitoring connectivity'],
  'Shading level': ['Mức bóng che', 'Shading level'],
  'Earthing condition': ['Tình trạng tiếp địa', 'Earthing condition'],
  'Observations': ['Nhận xét', 'Observations'],
  'Additional work': ['Công việc bổ sung', 'Additional work'],
  'Timeline / next action': ['Tiến độ / việc tiếp theo', 'Timeline / next action'],
  'Technical feasibility': ['Tính khả thi kỹ thuật', 'Technical feasibility']
};

function doGet() {
  return jsonOut_({ ok: true, service: 'anduor-survey', version: 1 });
}

function doPost(e) {
  try {
    return handlePost_(e);
  } catch (err) {
    console.error('doPost failed');
    return jsonOut_(fail_('server_error', MSG.server));
  }
}

function handlePost_(e) {
  var raw = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
  if (!raw) return jsonOut_(fail_('invalid', MSG.invalid));
  if (raw.length > MAX_BODY_CHARS) return jsonOut_(fail_('too_large', MSG.tooLarge));

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return jsonOut_(fail_('rate_limited', MSG.rate));
  try {
    var data;
    try {
      data = JSON.parse(raw.replace(/^\uFEFF/, ''));
    } catch (parseErr) {
      return jsonOut_(fail_('invalid', MSG.invalid));
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return jsonOut_(fail_('invalid', MSG.invalid));
    }

    var device = sanitizeId_(data.deviceId);
    if (!takeRateSlot_(device)) return jsonOut_(fail_('rate_limited', MSG.rate));

    var expected = String(PropertiesService.getScriptProperties().getProperty('ACCESS_CODE') || '').trim();
    if (expected.length < MIN_CODE_LENGTH) return jsonOut_(fail_('not_configured', MSG.notConfigured));

    var code = typeof data.accessCode === 'string' ? data.accessCode.trim() : '';
    if (!safeEqual_(code, expected)) {
      Utilities.sleep(400);
      return jsonOut_(fail_('unauthorized', MSG.unauthorized));
    }

    var submissionId = typeof data.submissionId === 'string' ? data.submissionId : '';
    if (!/^[A-Za-z0-9-]{8,80}$/.test(submissionId)) return jsonOut_(fail_('invalid', MSG.invalid));

    var cache = CacheService.getScriptCache();
    if (cache.get('done:' + submissionId)) {
      return jsonOut_({ ok: true, duplicate: true, submissionId: submissionId, drive: 'skipped' });
    }

    var built = buildPackage_(data.record, submissionId);
    if (!built.ok) return jsonOut_(built);

    if (MailApp.getRemainingDailyQuota() < 1) return jsonOut_(fail_('quota', MSG.quota));

    var driveBlobs = [];
    for (var b = 0; b < built.blobs.length; b++) driveBlobs.push(built.blobs[b].copyBlob());

    MailApp.sendEmail(RECIPIENT, built.subject, built.body, {
      attachments: built.blobs,
      name: 'ANDUOR Survey'
    });

    try {
      cache.put('done:' + submissionId, '1', DEDUPE_TTL_SEC);
    } catch (cacheErr) {
      console.error('dedupe cache failed');
    }

    var drive = 'skipped';
    try {
      drive = saveDrive_(built.archiveName, driveBlobs);
    } catch (driveErr) {
      console.error('drive save failed');
      drive = 'failed';
    }

    return jsonOut_({
      ok: true,
      duplicate: false,
      submissionId: submissionId,
      id: built.recordId,
      drive: drive
    });
  } finally {
    lock.releaseLock();
  }
}

function buildPackage_(record, submissionId) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) return fail_('invalid', MSG.invalid);
  var id = typeof record.id === 'string' ? record.id : '';
  if (!/^[A-Za-z0-9_-]{4,80}$/.test(id)) return fail_('invalid', MSG.invalid);
  var version = record.version == null || record.version === '' ? 'cto' : record.version;
  if (version !== 'cto' && version !== 'sales') return fail_('invalid', MSG.invalid);
  var versionLabel = version === 'sales'
    ? 'Khảo sát Sales (bản mới) / Sales survey, new version'
    : 'Kỹ thuật (bản CTO) / Technical, CTO version';

  var fields = cleanFields_(record.fields);
  if (!fields) return fail_('invalid', MSG.invalid);
  var checks = cleanChecks_(record.checks);
  if (!checks) return fail_('invalid', MSG.invalid);
  var checkedItems = cleanCheckedItems_(record.checkedItems);
  if (!checkedItems) return fail_('invalid', MSG.invalid);
  var progress = cleanProgress_(record.progress);

  var photos = Array.isArray(record.photos) ? record.photos : null;
  if (!photos || photos.length > MAX_PHOTOS) return fail_('invalid', MSG.invalid);
  var signatures = record.signatures && typeof record.signatures === 'object' ? record.signatures : {};

  var blobs = [];
  var photoMeta = [];
  var total = 0;
  var i;
  for (i = 0; i < photos.length; i++) {
    var photo = photos[i];
    if (!photo || typeof photo !== 'object') return fail_('invalid', MSG.invalid);
    var category = oneLine_(typeof photo.category === 'string' ? photo.category : '', 120);
    var parsed = parseImage_(photo.data, 'photo-' + pad2_(i + 1));
    if (!parsed) return fail_('invalid', MSG.invalid);
    if (parsed.bytes > MAX_IMAGE_BYTES) return fail_('too_large', MSG.tooLarge);
    total += parsed.bytes;
    if (total > MAX_TOTAL_BYTES) return fail_('too_large', MSG.tooLarge);
    blobs.push(parsed.blob);
    photoMeta.push({ filename: parsed.filename, category: category });
  }

  var sigMeta = { inspector: null, customer: null };
  var sigs = [
    ['inspector', 'signature-inspector'],
    ['customer', 'signature-customer']
  ];
  for (i = 0; i < sigs.length; i++) {
    var key = sigs[i][0];
    var value = signatures[key];
    if (value == null || value === '') continue;
    var sig = parseImage_(value, sigs[i][1]);
    if (!sig) return fail_('invalid', MSG.invalid);
    if (sig.bytes > MAX_IMAGE_BYTES) return fail_('too_large', MSG.tooLarge);
    total += sig.bytes;
    if (total > MAX_TOTAL_BYTES) return fail_('too_large', MSG.tooLarge);
    blobs.push(sig.blob);
    sigMeta[key] = sig.filename;
  }

  var archive = {
    id: id,
    updated: oneLine_(typeof record.updated === 'string' ? record.updated : '', 40),
    submittedAt: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', "yyyy-MM-dd'T'HH:mm:ssXXX"),
    submissionId: submissionId,
    version: version,
    versionLabel: versionLabel,
    fields: fields,
    checks: checks,
    checkedItems: checkedItems,
    progress: progress,
    photos: photoMeta,
    signatures: sigMeta
  };
  var json = JSON.stringify(archive, null, 2);
  blobs.push(Utilities.newBlob(json, 'application/json', 'survey.json'));

  var cleaned = {
    id: id,
    updated: archive.updated,
    version: version,
    versionLabel: versionLabel,
    fields: fields,
    checks: checks,
    checkedItems: checkedItems,
    progress: progress,
    photos: photoMeta,
    signatures: sigMeta
  };

  return {
    ok: true,
    recordId: id,
    subject: buildSubject_(cleaned),
    body: buildBody_(cleaned),
    blobs: blobs,
    archiveName: archiveFolderName_(cleaned)
  };
}

function parseImage_(dataUrl, baseName) {
  if (typeof dataUrl !== 'string') return null;
  var match = dataUrl.match(/^data:image\/(jpeg|jpg|png);base64,([A-Za-z0-9+/=\r\n]+)$/);
  if (!match) return null;
  var b64 = match[2].replace(/[\r\n\s]/g, '');
  if (!b64 || b64.length > Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 8) return null;
  var bytes;
  try {
    bytes = Utilities.base64Decode(b64);
  } catch (err) {
    return null;
  }
  if (!bytes || !bytes.length) return null;
  var mime = match[1] === 'png' ? 'image/png' : 'image/jpeg';
  var ext = mime === 'image/png' ? '.png' : '.jpg';
  var filename = baseName + ext;
  return {
    bytes: bytes.length,
    filename: filename,
    blob: Utilities.newBlob(bytes, mime, filename)
  };
}

function cleanFields_(fields) {
  if (!fields || typeof fields !== 'object' || Array.isArray(fields)) return null;
  var keys = Object.keys(fields);
  if (keys.length > MAX_FIELDS) return null;
  var out = {};
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (!isSafeKey_(key) || key.length > MAX_FIELD_KEY) return null;
    var value = fields[key];
    if (typeof value !== 'string' || value.length > MAX_FIELD_VALUE || value === '__other__') return null;
    out[key] = value;
  }
  return out;
}

function cleanChecks_(checks) {
  if (checks == null) return {};
  if (typeof checks !== 'object' || Array.isArray(checks)) return null;
  var keys = Object.keys(checks);
  if (keys.length > MAX_CHECKS) return null;
  var out = {};
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i];
    if (!/^\d{1,2}-\d{1,3}$/.test(key)) return null;
    if (typeof checks[key] !== 'boolean') return null;
    out[key] = checks[key];
  }
  return out;
}

function cleanCheckedItems_(items) {
  if (items == null) return [];
  if (!Array.isArray(items) || items.length > MAX_CHECKED_ITEMS) return null;
  var out = [];
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    if (!item || typeof item !== 'object') return null;
    var row = {
      groupVi: oneLine_(item.groupVi, 200),
      groupEn: oneLine_(item.groupEn, 200),
      itemVi: oneLine_(item.itemVi, 300),
      itemEn: oneLine_(item.itemEn, 300)
    };
    if (!row.itemVi && !row.itemEn) return null;
    if (typeof item.level === 'string' && item.level) row.level = oneLine_(item.level, 40);
    out.push(row);
  }
  return out;
}

function cleanProgress_(progress) {
  if (!progress || typeof progress !== 'object') return null;
  function num(value) {
    return typeof value === 'number' && isFinite(value) ? Math.max(0, Math.min(10000, Math.round(value))) : 0;
  }
  return { checked: num(progress.checked), total: num(progress.total), percent: num(progress.percent) };
}

function isSafeKey_(key) {
  if (typeof key !== 'string' || !key) return false;
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') return false;
  return true;
}

function buildSubject_(record) {
  var name = oneLine_(record.fields['Customer name'] || 'Chưa có tên', 60);
  var date = oneLine_(record.fields['Visit date'] || '', 20);
  var tag = record.version === 'sales' ? 'Sales' : 'CTO';
  var subject = '[ANDUOR][' + tag + '] Khảo sát / Survey – ' + name;
  if (date) subject += ' – ' + date;
  return subject.slice(0, 180);
}

function buildBody_(record) {
  var lines = [];
  lines.push('ANDUOR – Biên bản khảo sát hiện trường điện mặt trời');
  lines.push('ANDUOR – Solar site inspection report');
  lines.push('');
  lines.push('Phiếu / Form: ' + (record.versionLabel || (record.version === 'sales'
    ? 'Khảo sát Sales (bản mới) / Sales survey, new version'
    : 'Kỹ thuật (bản CTO) / Technical, CTO version')));
  lines.push('');
  lines.push('Mã phiếu / Record: ' + record.id);
  if (record.updated) lines.push('Cập nhật trên máy / Updated on device: ' + record.updated);
  lines.push('Thời điểm nhận / Received: ' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd HH:mm:ss'));
  lines.push('');
  lines.push('--- Thông tin / Details ---');
  var keys = Object.keys(FIELD_LABELS);
  var seen = {};
  var i;
  for (i = 0; i < keys.length; i++) {
    seen[keys[i]] = true;
    var label = FIELD_LABELS[keys[i]];
    lines.push(label[0] + ' / ' + label[1] + ': ' + oneLine_(record.fields[keys[i]] || '', 500));
  }
  var extra = Object.keys(record.fields);
  for (i = 0; i < extra.length; i++) {
    if (seen[extra[i]]) continue;
    lines.push(oneLine_(extra[i], 80) + ': ' + oneLine_(record.fields[extra[i]], 500));
  }
  lines.push('');
  if (record.progress) {
    lines.push('--- Tiến độ / Progress ---');
    lines.push(record.progress.checked + ' / ' + record.progress.total + ' (' + record.progress.percent + '%)');
    lines.push('');
  }
  lines.push('--- Hạng mục đã chọn / Checked items ---');
  if (!record.checkedItems.length) {
    lines.push('(Không có / None)');
  } else {
    var lastGroup = '';
    for (i = 0; i < record.checkedItems.length; i++) {
      var item = record.checkedItems[i];
      var group = item.groupVi || item.groupEn || '';
      if (group && group !== lastGroup) {
        lines.push(group + (item.groupEn ? ' / ' + item.groupEn : ''));
        lastGroup = group;
      }
      lines.push('  - ' + (item.itemVi || item.itemEn) + (item.level ? ' [' + item.level + ']' : ''));
      if (item.itemEn && item.itemVi) lines.push('    ' + item.itemEn);
    }
  }
  lines.push('');
  lines.push('--- Ảnh / Photos ---');
  if (!record.photos.length) lines.push('(Không có ảnh / No photos)');
  for (i = 0; i < record.photos.length; i++) {
    lines.push((i + 1) + '. ' + (record.photos[i].category || 'Ảnh') + ' (' + record.photos[i].filename + ')');
  }
  lines.push('');
  lines.push('--- Chữ ký / Signatures ---');
  lines.push('Người khảo sát / Inspector: ' + (record.signatures.inspector ? 'đính kèm / attached (' + record.signatures.inspector + ')' : 'chưa có / none'));
  lines.push('Khách hàng / Customer: ' + (record.signatures.customer ? 'đính kèm / attached (' + record.signatures.customer + ')' : 'chưa có / none'));
  lines.push('');
  lines.push('Tệp survey.json là bản ghi. Ảnh và chữ ký là tệp đính kèm riêng, không nhúng base64 trong JSON.');
  lines.push('survey.json is the record. Photos and signatures are separate attachments; base64 is not repeated in the JSON.');
  lines.push('');
  lines.push('Hộp thư này là nơi lưu phiếu. Không chuyển tiếp nếu không cần.');
  lines.push('This mailbox is the record store. Do not forward unless required.');
  var body = lines.join('\n');
  if (body.length > 180000) body = body.slice(0, 180000) + '\n…';
  return body;
}

function archiveFolderName_(record) {
  var stamp = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd_HHmmss');
  var id = String(record.id).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  return stamp + '_' + id;
}

function saveDrive_(archiveName, blobs) {
  var props = PropertiesService.getScriptProperties();
  var setting = String(props.getProperty('DRIVE_FOLDER_ID') || '').trim();
  if (!setting) return 'skipped';
  var folder;
  if (setting.toUpperCase() === 'AUTO') {
    var autoId = String(props.getProperty('DRIVE_FOLDER_AUTO_ID') || '');
    if (autoId) {
      try {
        folder = DriveApp.getFolderById(autoId);
      } catch (err) {
        folder = null;
      }
    }
    if (!folder) {
      folder = DriveApp.createFolder('ANDUOR Khảo sát hiện trường');
      props.setProperty('DRIVE_FOLDER_AUTO_ID', folder.getId());
    }
  } else {
    folder = DriveApp.getFolderById(setting);
  }
  var sub = folder.createFolder(archiveName);
  for (var i = 0; i < blobs.length; i++) sub.createFile(blobs[i]);
  return 'saved';
}

function takeRateSlot_(deviceId) {
  var cache = CacheService.getScriptCache();
  var bucket = String(Math.floor(Date.now() / 1000 / RATE_WINDOW_SEC));
  var globalKey = 'rl:g:' + bucket;
  var globalCount = Number(cache.get(globalKey) || '0');
  if (globalCount >= RATE_MAX_GLOBAL) return false;
  var deviceKey = '';
  var deviceCount = 0;
  if (deviceId) {
    deviceKey = 'rl:d:' + deviceId + ':' + bucket;
    deviceCount = Number(cache.get(deviceKey) || '0');
    if (deviceCount >= RATE_MAX_DEVICE) return false;
  }
  cache.put(globalKey, String(globalCount + 1), RATE_WINDOW_SEC + 30);
  if (deviceKey) cache.put(deviceKey, String(deviceCount + 1), RATE_WINDOW_SEC + 30);
  return true;
}

function sanitizeId_(value) {
  var text = String(value || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 80);
  return text.length >= 8 ? text : '';
}

function safeEqual_(left, right) {
  left = String(left || '');
  right = String(right || '');
  var length = Math.max(left.length, right.length);
  var diff = left.length ^ right.length;
  for (var i = 0; i < length; i++) {
    var a = i < left.length ? left.charCodeAt(i) : 0;
    var b = i < right.length ? right.charCodeAt(i) : 0;
    diff |= a ^ b;
  }
  return diff === 0 && left.length > 0;
}

function oneLine_(value, max) {
  var text = String(value == null ? '' : value).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (text.length > max) text = text.slice(0, max);
  return text;
}

function pad2_(n) {
  return (n < 10 ? '0' : '') + n;
}

function fail_(error, message) {
  return { ok: false, error: error, message: message };
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
