/**
 * Hiruni & Lahiru — Wedding Invitation backend (Google Apps Script)
 *
 * Paste this whole file into Extensions → Apps Script (Code.gs) of the sheet:
 * https://docs.google.com/spreadsheets/d/1pxw5sAPMy2fkcyWKofcXNabvQ0IK1L5_QXMt70qaZzg/edit
 *
 * It automatically creates two separate tabs with formatted headers:
 *   • RSVP   – Timestamp | Full Name | Attendance | Guests | Dietary Notes | Invited As
 *   • Wishes – Timestamp | Name | Message
 *
 * Endpoints (Web App URL):
 *   POST  sheet=RSVP   name, attendance, guests, dietary, invitedAs
 *   POST  sheet=Wishes name, message
 *   GET   ?action=wishes  → latest wishes as JSON (shown on the website)
 *   GET   (no params)     → health check
 */

var SPREADSHEET_ID = '1pxw5sAPMy2fkcyWKofcXNabvQ0IK1L5_QXMt70qaZzg';
var MAX_WISHES_RETURNED = 100;

var SHEETS = {
  RSVP: {
    name: 'RSVP',
    headers: ['Timestamp', 'Full Name', 'Attendance', 'Guests', 'Dietary Notes', 'Invited As'],
    widths: [170, 220, 110, 80, 280, 220],
    headerColor: '#6B1E2E', // royal maroon
  },
  WISHES: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Message'],
    widths: [170, 220, 520],
    headerColor: '#0F5132', // emerald
  },
};

// ---------------------------------------------------------------------------
// Web app entry points
// ---------------------------------------------------------------------------

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    var data = parsePayload_(e);
    var key = normaliseSheetKey_(data.sheet);
    if (!key) {
      return json_({ ok: false, error: 'Invalid sheet. Use "RSVP" or "Wishes".' });
    }

    var sheet = getOrCreateSheet_(SHEETS[key]);
    var now = new Date();

    if (key === 'RSVP') {
      var name = clean_(data.name || data.fullName, 200);
      if (!name) return json_({ ok: false, error: 'Name is required.' });

      sheet.appendRow([
        now,
        name,
        clean_(data.attendance, 20) || 'Yes',
        Number(data.guests) || 0,
        clean_(data.dietary || data.dietaryNotes || data.dietaryRestrictions, 1000),
        clean_(data.invitedAs, 200),
      ]);
    } else {
      var wishName = clean_(data.name, 200);
      var message = clean_(data.message, 2000);
      if (!wishName || !message) return json_({ ok: false, error: 'Name and message are required.' });

      sheet.appendRow([now, wishName, message]);
    }

    sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    return json_({ ok: true, sheet: SHEETS[key].name, row: sheet.getLastRow() });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var action = e && e.parameter ? String(e.parameter.action || '').toLowerCase() : '';

  if (action === 'wishes') {
    try {
      return json_({ ok: true, wishes: getWishes_() });
    } catch (err) {
      return json_({ ok: false, error: String(err && err.message ? err.message : err) });
    }
  }

  return json_({ ok: true, message: 'Hiruni & Lahiru wedding endpoint is running.' });
}

/** Run once from the editor (▶ Run → setup) to create both tabs immediately. */
function setup() {
  getOrCreateSheet_(SHEETS.RSVP);
  getOrCreateSheet_(SHEETS.WISHES);

  // Remove the empty default tab if it is still there
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && defaultSheet.getLastRow() === 0 && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getOrCreateSheet_(config) {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);
  ensureHeaders_(sheet, config);
  return sheet;
}

function ensureHeaders_(sheet, config) {
  var headers = config.headers;
  var range = sheet.getRange(1, 1, 1, headers.length);
  var current = range.getValues()[0];

  var matches = true;
  for (var i = 0; i < headers.length; i++) {
    if (current[i] !== headers[i]) {
      matches = false;
      break;
    }
  }
  if (matches) return;

  // Sheet has data but no header row → insert one above it
  if (sheet.getLastRow() > 0 && String(current[0]) !== headers[0]) {
    sheet.insertRowBefore(1);
    range = sheet.getRange(1, 1, 1, headers.length);
  }

  range
    .setValues([headers])
    .setFontWeight('bold')
    .setFontColor('#FFFFFF')
    .setBackground(config.headerColor)
    .setHorizontalAlignment('center')
    .setVerticalAlignment('middle');

  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 32);
  for (var c = 0; c < config.widths.length; c++) {
    sheet.setColumnWidth(c + 1, config.widths[c]);
  }
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, headers.length).setWrap(true).setVerticalAlignment('top');
}

function getWishes_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheet = ss.getSheetByName(SHEETS.WISHES.name);
  if (!sheet || sheet.getLastRow() < 2) return [];

  var lastRow = sheet.getLastRow();
  var count = Math.min(MAX_WISHES_RETURNED, lastRow - 1);
  var rows = sheet.getRange(lastRow - count + 1, 1, count, 3).getValues();

  var wishes = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    // newest first
    var ts = rows[i][0];
    var name = String(rows[i][1] || '').trim();
    var message = String(rows[i][2] || '').trim();
    if (!name || !message) continue;
    wishes.push({
      timestamp: ts instanceof Date ? ts.toISOString() : String(ts),
      name: name,
      message: message,
    });
  }
  return wishes;
}

function normaliseSheetKey_(value) {
  var v = String(value || '').trim().toUpperCase();
  if (v === 'RSVP') return 'RSVP';
  if (v === 'WISHES' || v === 'WISH') return 'WISHES';
  return null;
}

function parsePayload_(e) {
  var params = (e && e.parameter) || {};
  if (Object.keys(params).length > 0) return params;

  var body = e && e.postData && e.postData.contents ? e.postData.contents : '';
  if (!body) return {};

  try {
    return JSON.parse(body);
  } catch (_) {
    return parseQueryString_(body);
  }
}

function parseQueryString_(query) {
  var out = {};
  String(query)
    .split('&')
    .forEach(function (part) {
      if (!part) return;
      var idx = part.indexOf('=');
      var k = idx >= 0 ? part.slice(0, idx) : part;
      var v = idx >= 0 ? part.slice(idx + 1) : '';
      out[decodeURIComponent(k.replace(/\+/g, ' '))] = decodeURIComponent(v.replace(/\+/g, ' '));
    });
  return out;
}

/** Trim, cap length, and neutralise spreadsheet formula injection (=, +, -, @). */
function clean_(value, maxLen) {
  var s = String(value == null ? '' : value).trim().slice(0, maxLen || 500);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
