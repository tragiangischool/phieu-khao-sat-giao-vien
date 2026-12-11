# Lịch Sử Phiên Làm Việc & Bàn Giao Dự Án (10/12/2026)

> Tài liệu này lưu lại toàn bộ nội dung, cấu hình và tóm tắt cuộc trò chuyện ngày **10/12/2026** để khi mở dự án trên máy tính ở nhà, bạn (hoặc Antigravity trên máy mới) chỉ cần đọc file này là nắm được đầy đủ 100% ngữ cảnh và làm tiếp ngay.

---

## 1. Tóm tắt toàn bộ công việc đã hoàn thành trong phiên (10/12/2026)

1. **Chuyển toàn bộ dự án sang tài khoản GitHub mới (`tragiangischool`):**
   - Đăng nhập GitHub CLI (`gh`) sang tài khoản `tragiangischool` (sau khi kháng nghị mở khóa tài khoản thành công).
   - Tạo repository mới (Public): https://github.com/tragiangischool/phieu-khao-sat-giao-vien
   - Cập nhật `.git/config` cục bộ sang `tragiangischool` và giữ nguyên toàn bộ lịch sử commit từ repo cũ (`thbao84/phieu-khao-sat-giao-vien`), bao gồm cả 9 commit cập nhật giao diện quản lý `admin.html`, biểu đồ thống kê, nén ảnh giáo viên và xuất CSV.

2. **Kích hoạt GitHub Pages cho tài khoản mới:**
   - Nhánh triển khai: `main` / thư mục gốc `/`
   - **Link khảo sát gửi phụ huynh:** https://tragiangischool.github.io/phieu-khao-sat-giao-vien/
   - **Link Quản lý & Thống kê (nội bộ):** https://tragiangischool.github.io/phieu-khao-sat-giao-vien/admin.html

3. **Tạo mới Google Sheets & Google Apps Script trên tài khoản Google của trường (`tragiang.***@gmail.com`):**
   - **Bảng tính Google Sheets (`Kết quả khảo sát GV Kindy 5.2`):**  
     https://docs.google.com/spreadsheets/d/1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec/edit
     - Spreadsheet ID: `1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec`
     - Tự động tạo 2 tab khi có phụ huynh gửi phiếu:
       - `TongHop`: Mỗi lượt nộp là 1 dòng (Mã lượt, Thời gian nộp, Trường, Lớp, Học kỳ, Điểm TB từng giáo viên, Góp ý phụ huynh).
       - `ChiTiet`: Điểm chi tiết từng tiêu chí của từng giáo viên.
   - **Dự án Google Apps Script (`Webhook Khao Sat GV Kindy 5.2`):**  
     https://script.google.com/home/projects/1ct3KlJbmlkcyAagm081aAx2z5P-1a62iqfQuLeatm-D5mfBsRPFMYndW/edit
     - Mã nguồn đồng bộ tại file `google-apps-script.gs` trong repo.
     - Đã triển khai **Web App (Phiên bản 2)** với quyền truy cập `Bất kỳ ai (Anyone)`:
       - `doPost(e)`: Nhận kết quả từ `index.html` và ghi vào `TongHop` + `ChiTiet` (có `LockService` chống ghi đè khi nhiều phụ huynh gửi cùng lúc).
       - `doGet()`: Trả về JSON `{ ok: true, rows: [...] }` từ tab `TongHop` để trang `admin.html` hiển thị biểu đồ thống kê trực tiếp.
   - **Web App URL (đã gắn vào `config.js` -> `submission.webhookUrl`):**  
     `https://script.google.com/macros/s/AKfycbwtXqFaRnaK9tU1IsqpNJq-dUXOvtVUDpZwP8hDu4L2LqElJe7hWO-cj0zeRvdxpEmq/exec`

---

## 2. Nhật ký hội thoại chính (10/12/2026)

- **Yêu cầu 1:** *"Làm tiếp form khảo sát"* → *"Tôi muốn đổi toàn bộ dự án sang tài khoản GitHub khác, giữ nguyên lịch sử."*
  - Đã đăng xuất phiên cũ trên trình duyệt và đăng nhập tài khoản mới `tragiangischool` qua `gh auth login --web`.
  - Phát hiện tài khoản `tragiangischool` mới tạo bị GitHub tạm khóa tự động (`HTTP 403: Sorry. Your account was suspended`), đã hướng dẫn gửi kháng nghị tại `https://support.github.com/contact/cannot_sign_in` và được GitHub mở khóa trong ngày.
  - Tạo repo `tragiangischool/phieu-khao-sat-giao-vien`, đổi `remote origin` và push toàn bộ lịch sử lên tài khoản mới.

- **Yêu cầu 2:** *"Bây giờ tôi muốn gửi link khảo sát cho phụ huynh trên GitHub mới này thì làm thế nào? Dữ liệu khảo sát được lưu ở đâu?"* → *"Bạn làm hết cho tôi đi (dùng mail tragiang...)"*
  - Đã bật GitHub Pages trên repo mới.
  - Tạo bảng tính Google Sheets `Kết quả khảo sát GV Kindy 5.2` và dự án Apps Script `Webhook Khao Sat GV Kindy 5.2` trên đúng tài khoản Google mới.
  - Triển khai Web App, gắn `webhookUrl` vào `config.js` và push lên GitHub.

- **Yêu cầu 3:** *"Ô, thế còn mục thống kê đâu? Bên dự án GitHub của thbao84 có phân chia ra 2 trang là trang gửi cho phụ huynh và trang để xem thống kê và quản lý mà."*
  - Kiểm tra phát hiện thư mục cục bộ trên máy trước đó đang ở commit `3ea7879`, thiếu 9 commit mới nhất từ `thbao84/phieu-khao-sat-giao-vien` (bao gồm `admin.html` và bảng thống kê).
  - Đã fetch & merge đầy đủ toàn bộ 9 commit từ `thbao84/phieu-khao-sat-giao-vien` sang `tragiangischool/phieu-khao-sat-giao-vien`.
  - Cập nhật thêm hàm `doGet()` trong `google-apps-script.gs` và deploy **Phiên bản 2** trên Apps Script để trang `admin.html` đọc trực tiếp dữ liệu thống kê từ Google Sheets mới (`{"ok":true,"rows":[]}`).

---

## 3. Hướng dẫn mở lại và làm tiếp khi về nhà

Khi ngồi vào máy tính ở nhà, bạn làm theo 4 bước sau:

1. **Đăng nhập GitHub trên máy ở nhà** (bằng tài khoản `tragiangischool`):
   ```bash
   gh auth login
   ```
2. **Tải dự án mới nhất về máy ở nhà:**
   ```bash
   git clone https://github.com/tragiangischool/phieu-khao-sat-giao-vien.git
   ```
   *(Nếu máy ở nhà đã từng clone repo cũ của `thbao84`, hãy xóa thư mục cũ hoặc đổi remote bằng lệnh: `git remote set-url origin https://github.com/tragiangischool/phieu-khao-sat-giao-vien.git` rồi chạy `git pull origin main`.)*
3. **Mở thư mục `phieu-khao-sat-giao-vien` làm Workspace trong Antigravity.**
4. **Nhắn câu đầu tiên cho Antigravity ở nhà:**
   > *"Hãy đọc `README.md` và `LICH-SU-PHIEN-LAM-VIEC.md` để nắm toàn bộ ngữ cảnh dự án, sau đó hỗ trợ tôi làm tiếp."*

---

## 4. Các việc có thể làm tiếp (Gợi ý)
- Cập nhật tên lớp và danh sách giáo viên thật cho các khối Tiểu học (1–5), THCS (6–9), THPT (10–12) trong `admin.html` → **Tải `config.js`** rồi cập nhật lên GitHub để áp dụng chung cho tất cả phụ huynh.
- Cập nhật ảnh thật của giáo viên vào thư mục `images/` hoặc tải ảnh trực tiếp trong trang `admin.html` rồi xuất lại `config.js`.
- Điền thử 1–2 phiếu khảo sát trên link công khai, kiểm tra hiển thị trên `admin.html` và Google Sheets, sau đó xóa dòng thử trước khi gửi chính thức cho phụ huynh.
- (Tùy chọn) Đặt mã PIN / mật khẩu đơn giản cho trang `admin.html` nếu không muốn người lạ biết đường dẫn mở xem trang quản lý.

---

## 5. Cập nhật phiên 11/12/2026
- Đã khôi phục đầy đủ `app.js` (bị ghi đè ở commit `6718aa0`) và giữ tính năng đồng bộ cấu hình giữa `admin.html` và `index.html`.
- Bổ sung hệ thống **Khối → Lớp → Giáo viên** gồm các khối: **Mầm non** (Kindy 5.2, 4.1, 3.1), **Tiểu học** (1A–5A). *(Khối THCS và THPT đã được bỏ ở phiên sau, xem mục 6.)*
- Trên `index.html`: Phụ huynh chọn Khối & Lớp trước khi bắt đầu khảo sát; danh sách giáo viên tự động thay đổi theo lớp.
- Trên `admin.html`: Có thể chọn Khối, thêm/xóa lớp, sửa trực tiếp tên lớp, thêm/sửa/xóa giáo viên theo từng lớp, và lọc thống kê theo Khối hoặc từng Lớp.

## 6. Cập nhật phiên 11/12/2026 (lần 2)
- **Bỏ 2 khối Trung học cơ sở và Trung học phổ thông** khỏi `config.js` (nhà trường không khảo sát 2 khối này). Chỉ còn Mầm non và Tiểu học.
- **Mỗi lớp có bộ câu hỏi riêng:** trong `config.js`, mỗi lớp có mục `criteria` gồm `homeroom` (câu hỏi cho GV Chủ nhiệm) và `subject` (câu hỏi cho GV Bộ môn). Lớp nào không có mục này sẽ dùng bộ câu hỏi chung `criteriaSets`. Hiện tại mọi lớp đang là bản sao của bộ câu hỏi cũ, cần nhập câu hỏi thật cho từng lớp.
- **`admin.html` có thêm tab "Câu hỏi khảo sát":** chọn lớp, sửa câu hỏi (mỗi dòng 1 câu), hoặc sao chép bộ câu hỏi từ lớp khác. Bấm "Lưu thay đổi" để áp dụng trên trình duyệt, hoặc "Tải config.js" rồi đưa lên GitHub để áp dụng cho mọi phụ huynh.
- **`configVersion`:** `config.js` có thêm `configVersion: 2`. Trình duyệt nào đang lưu cấu hình cũ (còn THCS/THPT) sẽ tự bỏ cấu hình đó và dùng `config.js` mới. Khi đổi cấu trúc lớn về sau, hãy tăng số này.
- **`google-apps-script.gs` cần dán lại và triển khai phiên bản mới** (Deploy -> Manage deployments -> Edit -> New version): số cột `TC` trong `ChiTietPhieu` tự mở rộng theo số câu hỏi, bảng `TongHop` ghi đúng cột cho từng giáo viên của mọi lớp, bảng `ThongKeTieuChi` tách theo lớp (thêm cột "Lớp").

## 7. Cập nhật phiên 11/12/2026 (lần 3)
- **Trang quản lý:** bỏ ô chọn "Bộ tiêu chí" ở từng giáo viên. Bộ câu hỏi tự theo chức danh: chức danh có chữ "Chủ nhiệm" dùng câu hỏi GV Chủ nhiệm, các chức danh khác dùng câu hỏi GV Bộ môn (nội dung câu hỏi soạn ở tab "Câu hỏi khảo sát").
- **Ảnh giáo viên to hơn** (tỷ lệ chân dung 4:5): khung xem trước ở trang quản lý 120x150, ảnh trong phiếu khảo sát 120x150 (96x120 trên điện thoại). Ảnh tải lên được nén ở 480px thay vì 240px để rõ nét hơn.
- **Đổi tên nút** "Chỉnh sửa GV" thành "Chỉnh sửa phiếu & GV".
- **Thống kê chi tiết từng tiêu chí** trong `admin.html`: với mỗi giáo viên hiển thị từng câu hỏi, số lượt, điểm trung bình và phân bố số lượt theo từng mức điểm (10/9/8/7/0). Lọc theo Khối, Lớp, Giáo viên và xuất CSV riêng. Dữ liệu lấy từ sheet `ChiTiet` qua `google-apps-script.gs` (đường dẫn `?action=criteria`), **cần dán lại script và triển khai phiên bản mới** thì mới có dữ liệu thật.

## 8. Cập nhật phiên 11/12/2026 (lần 4)
- **Ảnh giáo viên rất lớn** trong phiếu khảo sát: khung ảnh chân dung 230x288 (trên điện thoại ảnh nằm giữa, phía trên tên), bấm vào ảnh để xem phóng to toàn màn hình. Khung xem trước ở trang quản lý 168x210. Ảnh tải lên được nén tối đa 640px.
- **Số thứ tự đứng đầu mỗi câu hỏi:** hiển thị chữ đỏ đậm "Câu 1.", "Câu 2."... ngay đầu câu hỏi. Số thứ tự bắt đầu lại từ Câu 1 ở mỗi giáo viên.
- **Nơi lưu dữ liệu:** mỗi phiếu gửi xong được `app.js` gửi tới Google Apps Script (`submission.webhookUrl` trong `config.js`) và ghi vào Google Sheets `1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec` (các sheet `ChiTietPhieu`, `TongHop`, `ChiTiet`, `ThongKeTieuChi`). Trình duyệt của phụ huynh chỉ giữ thêm một bản nháp/bản sao tạm trên máy họ.

## 9. Cập nhật phiên 11/12/2026 (lần 5) và phần bàn giao
- **Bố cục đầu mỗi giáo viên theo mẫu Microsoft Forms của nhà trường:** ô số thứ tự giáo viên, dòng "Chức danh: TÊN GIÁO VIÊN  LỚP ...", số điện thoại, bộ đếm tiến độ ở bên trái; ảnh chân dung lớn (tỷ lệ 2:3, 210x315) ở bên phải. Trên điện thoại ảnh chuyển lên trên, căn giữa. Khung xem trước ảnh ở trang quản lý cũng theo tỷ lệ 2:3 (160x240). Phần chấm điểm vẫn là các nút bấm theo từng câu (chưa chuyển sang dạng bảng ma trận như Microsoft Forms vì khó dùng trên điện thoại).

### Việc còn lại (theo thứ tự)
1. Đưa toàn bộ file mới lên GitHub (repo `tragiangischool/phieu-khao-sat-giao-vien`).
2. Dán lại `google-apps-script.gs` vào dự án Apps Script rồi Deploy -> Manage deployments -> Edit -> New version (để thống kê chi tiết từng tiêu chí và số câu hỏi khác nhau giữa các lớp hoạt động đúng).
3. Nhập câu hỏi thật cho từng lớp (hiện mọi lớp đang là bản sao của bộ câu hỏi cũ): dùng `admin.html` -> Chỉnh sửa phiếu & GV -> tab "Câu hỏi khảo sát", rồi "Tải config.js" và thay file trong repo. Nên chốt câu hỏi trước khi gửi phụ huynh.
4. Nhập tên giáo viên thật và tải ảnh thật cho từng lớp (nên dùng ảnh dọc, tỷ lệ 2:3).
5. Cập nhật học kỳ, năm học trong `config.js` (hiện vẫn là HKI 2023-2024).
6. Gửi thử 1-2 phiếu, kiểm tra Google Sheets và trang thống kê, xóa dòng thử rồi mới gửi cho phụ huynh.

### Câu mở đầu khi chuyển sang tài khoản/cuộc trò chuyện mới
> Đây là dự án web khảo sát giáo viên (HTML/CSS/JS, dữ liệu lưu vào Google Sheets qua Apps Script). Hãy đọc `README.md` và `LICH-SU-PHIEN-LAM-VIEC.md` (đặc biệt mục 5 đến 9) để nắm ngữ cảnh, rồi giúp tôi làm tiếp phần: ...

## 10. Cập nhật phiên 11/12/2026 (lần 6)
- **`config.js` (`configVersion: 3`):** danh sách lớp mới. Mầm non: Sunshine 1 (3 GV), Sunny 3 (2), Nursery 1 (3), Kindy 3.1, 3.2, 4.1, 4.2, 5.1 (2 GV mỗi lớp), Kindy 5.2 (giữ nguyên 8 GV thật). Tiểu học: 1A, 2A, 3A, 3B, 4A, 5A (4 GV mỗi lớp: 1 chủ nhiệm + 3 bộ môn). Giáo viên là tên mẫu để chủ dự án thay bằng tên thật. Id lớp: `sunshine-1`, `sunny-3`, `nursery-1`, `kindy-3-1`..., `lop-1a`, `lop-3b`...
- **`app.js`:** thêm `buildTeacherSummary()` và `renderTeacherSummaryTable()`: điểm trung bình theo giáo viên gộp mọi lớp (trọng số theo số phiếu). Nếu Apps Script mới (có `?action=criteria`) thì tính từ sheet `ChiTiet`, nếu không thì từ `TongHop`. Thêm biến `criteriaFromSheet`, thêm ô sắp xếp `statsSortSelect`.
- **`admin.html`, `styles.css`:** thẻ "Điểm trung bình theo giáo viên" dạng bảng (cột: #, Giáo viên, Điểm TB từng lớp, Tổng phiếu, Điểm TB chung).
- **Thông báo về Apps Script** được viết lại rõ nghĩa hơn (phân biệt "script bản cũ" và "không kết nối được Google Sheets").
- **Quy ước mới:** sau mỗi lượt trò chuyện phải cập nhật `NHAT-KY-TRO-CHUYEN.md` (ngữ cảnh/hỏi đáp) và file này (chi tiết kỹ thuật).

---

## Cập nhật 11/12/2026 - Đổi Web App URL
- Đổi `submission.webhookUrl` trong `config.js` sang Web App URL mới `.../AKfycbwtXqFaRnaK9tU1IsqpNJq-dUXOvtVUDpZwP8hDu4L2LqElJe7hWO-cj0zeRvdxpEmq/exec` (thay URL cũ `AKfycbzFPhu...`).
- Tăng `configVersion` từ 3 lên 4 để trình duyệt đã lưu cấu hình cũ tự bỏ URL cũ và nạp lại `config.js`.
- Lưu ý: link chỉnh sửa dự án Apps Script ở mục 1 có thể là của dự án cũ, cần cập nhật nếu URL mới thuộc dự án khác.
