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

    // 1. Ghi vào sheet "TongHop" (mỗi lượt phụ huynh gửi = 1 dòng)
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

    // 2. Ghi vào sheet "ChiTiet" (chi tiết từng tiêu chí của từng giáo viên)
    var detailSheet = getOrCreateSheet(ss, "ChiTiet", function (sheet) {
      var headers = [
        "Mã lượt",
        "Thời gian nộp",
        "Lớp",
        "Học kỳ",
        "Vai trò",
        "Giáo viên",
        "Điểm TB GV",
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
          t.averageScore,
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
