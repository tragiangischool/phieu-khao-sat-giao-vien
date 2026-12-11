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
     `https://script.google.com/macros/s/AKfycbzFPhuwMPP1HhbnZNfJGj5qm7cnZhoWswiyYwxqgOuvFKk_BO-uPxSI4aN5SDWvNrMh/exec`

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
- Bổ sung hệ thống **Khối → Lớp → Giáo viên** gồm 4 khối: **Mầm non** (Kindy 5.2, 4.1, 3.1), **Tiểu học** (1A–5A), **Trung học cơ sở** (6A–9A), **Trung học phổ thông** (10A–12A).
- Trên `index.html`: Phụ huynh chọn Khối & Lớp trước khi bắt đầu khảo sát; danh sách giáo viên tự động thay đổi theo lớp.
- Trên `admin.html`: Có thể chọn Khối, thêm/xóa lớp, sửa trực tiếp tên lớp, thêm/sửa/xóa giáo viên theo từng lớp, và lọc thống kê theo Khối hoặc từng Lớp.
