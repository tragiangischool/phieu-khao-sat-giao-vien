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
    // 2. Ghi vào sheet "ChiTietPhieu" (mỗi giáo viên trong 1 lượt nộp = 1 dòng với đủ 10 cột điểm TC1-TC10, không dùng điểm TB)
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
      for (var cIdx = 0; cIdx < 10; cIdx++) {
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
    var summarySheet = getOrCreateSheet(ss, "TongHop", function (sheet) {
      var headers = ["Mã lượt", "Thời gian nộp", "Trường", "Lớp", "Học kỳ"];
      for (var i = 0; i < teachers.length; i++) {
        headers.push(teachers[i].name + " (" + teachers[i].role + ")");
      }
      headers.push("Góp ý phụ huynh");
      sheet.appendRow(headers);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    });

    var summaryRow = [
      submissionId,
      formattedTime,
      payload.school || "",
      payload.className || "",
      payload.term || ""
    ];
    for (var i = 0; i < teachers.length; i++) {
      summaryRow.push(teachers[i].averageScore);
    }
    summaryRow.push(payload.feedback || "");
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

function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById("1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec");
  var sheet = ss.getSheetByName("TongHop");
  if (!sheet || sheet.getLastRow() <= 1) {
    return jsonResponse({ ok: true, rows: [] });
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

  return jsonResponse({ ok: true, rows: rows });
}

function capNhatThongKeThuCong() {
  var ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById("1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec");
  rebuildStatsSheet(ss);
}

function rebuildStatsSheet(ss) {
  var detailSheet = ss.getSheetByName("ChiTiet");
  var statsSheet = getOrCreateSheet(ss, "ThongKeTieuChi");
  statsSheet.clearContents();

  var headers = [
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

  if (!detailSheet || detailSheet.getLastRow() <= 1) {
    return;
  }

  var values = detailSheet.getDataRange().getValues();
  var colHeaders = values[0];
  var idxRole = colHeaders.indexOf("Vai trò");
  var idxTeacher = colHeaders.indexOf("Giáo viên");
  var idxOrder = colHeaders.indexOf("STT tiêu chí");
  var idxCriterion = colHeaders.indexOf("Nội dung tiêu chí");
  var idxScore = colHeaders.indexOf("Điểm");

  if (idxTeacher === -1 || idxOrder === -1 || idxScore === -1) {
    return;
  }

  var map = {};
  var orderedKeys = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var role = idxRole !== -1 ? String(row[idxRole] || "").trim() : "";
    var teacher = String(row[idxTeacher] || "").trim();
    var order = Number(row[idxOrder]);
    var criterion = idxCriterion !== -1 ? String(row[idxCriterion] || "").trim() : "";
    var score = Number(row[idxScore]);

    if (!teacher || isNaN(order)) {
      continue;
    }

    var key = teacher + "||" + order;
    if (!map[key]) {
      map[key] = {
        role: role,
        teacher: teacher,
        order: order,
        criterion: criterion,
        total: 0,
        c10: 0,
        c9: 0,
        c8: 0,
        c7: 0,
        c0: 0
      };
      orderedKeys.push(key);
    }

    var entry = map[key];
    if (!entry.criterion && criterion) {
      entry.criterion = criterion;
    }
    if (!isNaN(score)) {
      entry.total += 1;
      if (score === 10) entry.c10 += 1;
      else if (score === 9) entry.c9 += 1;
      else if (score === 8) entry.c8 += 1;
      else if (score === 7) entry.c7 += 1;
      else if (score === 0) entry.c0 += 1;
    }
  }

  if (orderedKeys.length === 0) {
    return;
  }

  var outRows = [];
  for (var i = 0; i < orderedKeys.length; i++) {
    var item = map[orderedKeys[i]];
    outRows.push([
      item.role,
      item.teacher,
      item.order,
      item.criterion,
      item.total,
      item.c10,
      item.c9,
      item.c8,
      item.c7,
      item.c0
    ]);
  }

  statsSheet.getRange(2, 1, outRows.length, headers.length).setValues(outRows);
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
