/**
 * GOOGLE APPS SCRIPT - NHẬN DỮ LIỆU PHIẾU KHẢO SÁT VÀO GOOGLE SHEETS
 * -------------------------------------------------------------------------
 * Hướng dẫn cài đặt:
 * 1. Tạo một Google Sheets mới (https://sheets.new).
 * 2. Vào menu: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa mã mặc định và dán toàn bộ nội dung file này vào, sau đó Lưu (Ctrl+S).
 * 4. Bấm Triển khai (Deploy) -> Triển khai mới (New deployment).
 *    - Loại (Select type): Ứng dụng web (Web app)
 *    - Thực thi dưới dạng (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 5. Bấm Triển khai, cấp quyền cho script, rồi copy URL Web App.
 * 6. Dán URL đó vào `submission.webhookUrl` trong file `config.js` rồi push lên GitHub.
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: "Empty request body" });
    }

    var payload = JSON.parse(e.postData.contents);
    var SPREADSHEET_ID = "1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec";
    var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID);

    var submittedDate = payload.submittedAt ? new Date(payload.submittedAt) : new Date();
    var formattedTime = Utilities.formatDate(submittedDate, "Asia/Ho_Chi_Minh", "yyyy-MM-dd HH:mm:ss");
    var submissionId = Utilities.getUuid().slice(0, 8);
    var teachers = Array.isArray(payload.teachers) ? payload.teachers : [];

    // 1. Ghi vào sheet "ThongKeTieuChi" (sẽ tự động tổng hợp lại ở bước cuối)
    // 2. Ghi vào sheet "ChiTietPhieu" (mỗi giáo viên trong 1 lượt nộp = 1 dòng, các cột TC 1..TC n; mỗi lớp có thể có số câu hỏi khác nhau nên số cột TC tự mở rộng)
    var detailWideSheet = getOrCreateSheet(ss, "ChiTietPhieu", function (sheet) {
      var headers = [
        "Mã lượt",
        "Thời gian nộp",
        "Lớp",
        "Học kỳ",
        "Vai trò",
        "Giáo viên",
        "TC 1",
        "TC 2",
        "TC 3",
        "TC 4",
        "TC 5",
        "TC 6",
        "TC 7",
        "TC 8",
        "TC 9",
        "TC 10",
        "Góp ý phụ huynh"
      ];
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    });

    var neededCriteria = 10;
    for (var nIdx = 0; nIdx < teachers.length; nIdx++) {
      var nScores = Array.isArray(teachers[nIdx].scores) ? teachers[nIdx].scores : [];
      if (nScores.length > neededCriteria) neededCriteria = nScores.length;
    }
    var criteriaCols = ensureCriteriaColumns(detailWideSheet, neededCriteria);

    var wideRows = [];
    for (var wIdx = 0; wIdx < teachers.length; wIdx++) {
      var wt = teachers[wIdx];
      var wScores = Array.isArray(wt.scores) ? wt.scores : [];
      var wideRow = [
        submissionId,
        formattedTime,
        payload.className || "",
        payload.term || "",
        wt.role || "",
        wt.name || ""
      ];
      for (var cIdx = 0; cIdx < criteriaCols; cIdx++) {
        wideRow.push(wScores[cIdx] && wScores[cIdx].score !== undefined ? wScores[cIdx].score : "");
      }
      wideRow.push(payload.feedback || "");
      wideRows.push(wideRow);
    }

    if (wideRows.length > 0) {
      detailWideSheet
        .getRange(detailWideSheet.getLastRow() + 1, 1, wideRows.length, wideRows[0].length)
        .setValues(wideRows);
    }

    // 3. Ghi vào sheet "TongHop" (giữ tương thích cho biểu đồ trên admin.html)
    // Mỗi giáo viên là 1 cột "Tên (Vai trò)"; cột mới được thêm trước cột "Góp ý phụ huynh",
    // nên nhiều lớp với danh sách giáo viên khác nhau vẫn ghi đúng cột.
    var summarySheet = getOrCreateSheet(ss, "TongHop", function (sheet) {
      var headers = ["Mã lượt", "Thời gian nộp", "Trường", "Lớp", "Học kỳ", "Góp ý phụ huynh"];
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    });

    var summaryHeaders = summarySheet.getRange(1, 1, 1, summarySheet.getLastColumn()).getValues()[0];
    for (var hIdx = 0; hIdx < teachers.length; hIdx++) {
      var teacherHeader = teachers[hIdx].name + " (" + teachers[hIdx].role + ")";
      if (summaryHeaders.indexOf(teacherHeader) === -1) {
        var feedbackCol = summaryHeaders.length; // cột cuối = Góp ý phụ huynh
        summarySheet.insertColumnBefore(feedbackCol);
        summarySheet.getRange(1, feedbackCol).setValue(teacherHeader).setFontWeight("bold");
        summaryHeaders.splice(summaryHeaders.length - 1, 0, teacherHeader);
      }
    }

    var summaryRow = [];
    for (var sc = 0; sc < summaryHeaders.length; sc++) {
      summaryRow.push("");
    }
    summaryRow[0] = submissionId;
    summaryRow[1] = formattedTime;
    summaryRow[2] = payload.school || "";
    summaryRow[3] = payload.className || "";
    summaryRow[4] = payload.term || "";
    for (var i = 0; i < teachers.length; i++) {
      var colIdx = summaryHeaders.indexOf(teachers[i].name + " (" + teachers[i].role + ")");
      if (colIdx !== -1) summaryRow[colIdx] = teachers[i].averageScore;
    }
    summaryRow[summaryHeaders.length - 1] = payload.feedback || "";
    summarySheet.appendRow(summaryRow);

    // 4. Ghi vào sheet "ChiTiet" (dữ liệu thô từng tiêu chí của từng giáo viên)
    var detailSheet = getOrCreateSheet(ss, "ChiTiet", function (sheet) {
      var headers = [
        "Mã lượt",
        "Thời gian nộp",
        "Lớp",
        "Học kỳ",
        "Vai trò",
        "Giáo viên",
        "STT tiêu chí",
        "Nội dung tiêu chí",
        "Điểm",
        "Góp ý phụ huynh"
      ];
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    });

    var detailRows = [];
    for (var tIdx = 0; tIdx < teachers.length; tIdx++) {
      var t = teachers[tIdx];
      var scores = Array.isArray(t.scores) ? t.scores : [];
      for (var sIdx = 0; sIdx < scores.length; sIdx++) {
        detailRows.push([
          submissionId,
          formattedTime,
          payload.className || "",
          payload.term || "",
          t.role || "",
          t.name || "",
          sIdx + 1,
          scores[sIdx].criterion || "",
          scores[sIdx].score,
          payload.feedback || ""
        ]);
      }
    }

    if (detailRows.length > 0) {
      detailSheet
        .getRange(detailSheet.getLastRow() + 1, 1, detailRows.length, detailRows[0].length)
        .setValues(detailRows);
    }

    // 5. Cập nhật bảng thống kê theo từng mức điểm & từng tiêu chí của mỗi giáo viên
    rebuildStatsSheet(ss);

    return jsonResponse({ ok: true, submissionId: submissionId });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Phiên bản API — admin.html dùng để biết script đã cập nhật thống kê tiêu chí chưa
var SCRIPT_API_VERSION = 3;

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById("1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec");
  var action = e && e.parameter ? String(e.parameter.action || "") : "";

  // ?action=version -> kiểm tra nhanh bản script đang deploy
  if (action === "version") {
    return jsonResponse({ ok: true, version: SCRIPT_API_VERSION, features: ["criteria", "summary"] });
  }

  // ?action=criteria -> thống kê chi tiết từng tiêu chí của từng giáo viên
  if (action === "criteria") {
    var items = collectCriteriaStats(ss);
    return jsonResponse({
      ok: true,
      version: SCRIPT_API_VERSION,
      items: items,
      count: items.length
    });
  }

  var sheet = ss.getSheetByName("TongHop");
  if (!sheet || sheet.getLastRow() <= 1) {
    return jsonResponse({ ok: true, version: SCRIPT_API_VERSION, rows: [] });
  }

  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var rows = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var rawTime = row[1];
    var submittedAt = rawTime instanceof Date
      ? Utilities.formatDate(rawTime, "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss")
      : String(rawTime || "");

    var scores = {};
    for (var c = 5; c < headers.length - 1; c++) {
      var teacherName = String(headers[c] || "").replace(/\s*\([^)]*\)\s*$/, "").trim();
      var val = row[c];
      if (teacherName && val !== "" && val !== null && !isNaN(Number(val))) {
        scores[teacherName] = Number(val);
      }
    }

    rows.push({
      submittedAt: submittedAt,
      className: String(row[3] || ""),
      term: String(row[4] || ""),
      scores: scores,
      feedback: String(row[headers.length - 1] || "")
    });
  }

  return jsonResponse({ ok: true, version: SCRIPT_API_VERSION, rows: rows });
}

function capNhatThongKeThuCong() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById("1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec");
  rebuildStatsSheet(ss);
}

// Tổng hợp thành danh sách: mỗi phần tử = 1 tiêu chí của 1 giáo viên trong 1 lớp
// {className, role, teacher, order, criterion, total, sum, dist: {"10": n, "9": n, ...}}
// Ưu tiên sheet "ChiTiet" (dạng dài); nếu trống thì đọc sheet "ChiTietPhieu" (dạng rộng).
function collectCriteriaStats(ss) {
  var fromLong = collectCriteriaStatsFromChiTiet(ss);
  if (fromLong.length > 0) return fromLong;
  return collectCriteriaStatsFromChiTietPhieu(ss);
}

function collectCriteriaStatsFromChiTiet(ss) {
  var detailSheet = ss.getSheetByName("ChiTiet");
  if (!detailSheet || detailSheet.getLastRow() <= 1) {
    return [];
  }

  var values = detailSheet.getDataRange().getValues();
  var colHeaders = values[0];
  var idxClass = colHeaders.indexOf("Lớp");
  var idxRole = colHeaders.indexOf("Vai trò");
  var idxTeacher = colHeaders.indexOf("Giáo viên");
  var idxOrder = colHeaders.indexOf("STT tiêu chí");
  var idxCriterion = colHeaders.indexOf("Nội dung tiêu chí");
  var idxScore = colHeaders.indexOf("Điểm");

  if (idxTeacher === -1 || idxOrder === -1 || idxScore === -1) {
    return [];
  }

  var map = {};
  var orderedKeys = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var className = idxClass !== -1 ? String(row[idxClass] || "").trim() : "";
    var role = idxRole !== -1 ? String(row[idxRole] || "").trim() : "";
    var teacher = String(row[idxTeacher] || "").trim();
    var order = Number(row[idxOrder]);
    var criterion = idxCriterion !== -1 ? String(row[idxCriterion] || "").trim() : "";
    var score = Number(row[idxScore]);

    if (!teacher || isNaN(order)) {
      continue;
    }

    var key = className + "||" + teacher + "||" + (criterion || ("#" + order));
    if (!map[key]) {
      map[key] = {
        className: className,
        role: role,
        teacher: teacher,
        order: order,
        criterion: criterion || ("Tiêu chí " + order),
        total: 0,
        sum: 0,
        dist: {}
      };
      orderedKeys.push(key);
    }

    var entry = map[key];
    if (!isNaN(score) && row[idxScore] !== "") {
      entry.total += 1;
      entry.sum += score;
      entry.dist[String(score)] = (entry.dist[String(score)] || 0) + 1;
    }
  }

  var result = [];
  for (var i = 0; i < orderedKeys.length; i++) {
    result.push(map[orderedKeys[i]]);
  }
  return result;
}

// Fallback: sheet ChiTietPhieu — mỗi dòng 1 GV, các cột TC 1..TC n
function collectCriteriaStatsFromChiTietPhieu(ss) {
  var sheet = ss.getSheetByName("ChiTietPhieu");
  if (!sheet || sheet.getLastRow() <= 1) {
    return [];
  }

  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  var idxClass = headers.indexOf("Lớp");
  var idxRole = headers.indexOf("Vai trò");
  var idxTeacher = headers.indexOf("Giáo viên");
  if (idxTeacher === -1) return [];

  var tcCols = []; // { colIndex, order }
  for (var h = 0; h < headers.length; h++) {
    var m = String(headers[h] || "").match(/^TC\s*(\d+)$/i);
    if (m) tcCols.push({ col: h, order: Number(m[1]) });
  }
  if (tcCols.length === 0) return [];

  var map = {};
  var orderedKeys = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var className = idxClass !== -1 ? String(row[idxClass] || "").trim() : "";
    var role = idxRole !== -1 ? String(row[idxRole] || "").trim() : "";
    var teacher = String(row[idxTeacher] || "").trim();
    if (!teacher) continue;

    for (var t = 0; t < tcCols.length; t++) {
      var tc = tcCols[t];
      var raw = row[tc.col];
      if (raw === "" || raw === null || raw === undefined) continue;
      var score = Number(raw);
      if (isNaN(score)) continue;

      var key = className + "||" + teacher + "||#" + tc.order;
      if (!map[key]) {
        map[key] = {
          className: className,
          role: role,
          teacher: teacher,
          order: tc.order,
          criterion: "Tiêu chí " + tc.order,
          total: 0,
          sum: 0,
          dist: {}
        };
        orderedKeys.push(key);
      }
      var entry = map[key];
      entry.total += 1;
      entry.sum += score;
      entry.dist[String(score)] = (entry.dist[String(score)] || 0) + 1;
    }
  }

  var result = [];
  for (var i = 0; i < orderedKeys.length; i++) {
    result.push(map[orderedKeys[i]]);
  }
  return result;
}

function rebuildStatsSheet(ss) {
  var statsSheet = getOrCreateSheet(ss, "ThongKeTieuChi");
  statsSheet.clearContents();

  var headers = [
    "Lớp",
    "Vai trò",
    "Giáo viên",
    "STT",
    "Nội dung tiêu chí",
    "Tổng lượt",
    "10đ (Hoàn toàn hài lòng)",
    "9đ (Hài lòng)",
    "8đ (Bình thường)",
    "7đ (Không hài lòng)",
    "0đ (Hoàn toàn không hài lòng)"
  ];
  statsSheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
  statsSheet.setFrozenRows(1);

  var items = collectCriteriaStats(ss);
  if (items.length === 0) {
    return;
  }

  var outRows = [];
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    outRows.push([
      item.className,
      item.role,
      item.teacher,
      item.order,
      item.criterion,
      item.total,
      item.dist["10"] || 0,
      item.dist["9"] || 0,
      item.dist["8"] || 0,
      item.dist["7"] || 0,
      item.dist["0"] || 0
    ]);
  }

  statsSheet.getRange(2, 1, outRows.length, headers.length).setValues(outRows);
}

// Đảm bảo sheet ChiTietPhieu có đủ cột "TC 1".."TC n" (chèn thêm trước cột "Góp ý phụ huynh").
// Trả về tổng số cột TC hiện có.
function ensureCriteriaColumns(sheet, needed) {
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var tcCount = 0;
  for (var i = 0; i < headers.length; i++) {
    if (/^TC \d+$/.test(String(headers[i]))) tcCount++;
  }
  if (tcCount >= needed) return tcCount;

  var feedbackCol = headers.length; // cột cuối = Góp ý phụ huynh
  sheet.insertColumnsBefore(feedbackCol, needed - tcCount);
  for (var k = tcCount + 1; k <= needed; k++) {
    sheet.getRange(1, 6 + k).setValue("TC " + k).setFontWeight("bold");
  }
  return needed;
}

function getOrCreateSheet(ss, name, onCreate) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (onCreate) {
      onCreate(sheet);
    }
  }
  return sheet;
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
