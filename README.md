# Phiếu Khảo Sát Độ Hài Lòng Phụ Huynh — iSchool

Dự án web khảo sát đánh giá giáo viên dành cho phụ huynh (giao diện iSchool Đỏ, tối ưu cho cả điện thoại và máy tính), kết nối trực tiếp với Google Sheets để thu thập và xem thống kê.

## 1. Các đường dẫn quan trọng
- **Link gửi phụ huynh:** https://tragiangischool.github.io/phieu-khao-sat-giao-vien/
- **Link Quản lý & Thống kê (nội bộ):** https://tragiangischool.github.io/phieu-khao-sat-giao-vien/admin.html
- **Repository GitHub:** https://github.com/tragiangischool/phieu-khao-sat-giao-vien
- **Bảng tính Google Sheets thống kê:** https://docs.google.com/spreadsheets/d/1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec/edit
- **Dự án Google Apps Script (Webhook):** https://script.google.com/home/projects/1ct3KlJbmlkcyAagm081aAx2z5P-1a62iqfQuLeatm-D5mfBsRPFMYndW/edit
- **Web App URL hiện dùng (`submission.webhookUrl` trong `config.js`):** https://script.google.com/macros/s/AKfycbwtXqFaRnaK9tU1IsqpNJq-dUXOvtVUDpZwP8hDu4L2LqElJe7hWO-cj0zeRvdxpEmq/exec
- **Nhật ký bàn giao & lịch sử phiên làm việc:** Xem chi tiết tại [LICH-SU-PHIEN-LAM-VIEC.md](./LICH-SU-PHIEN-LAM-VIEC.md)

## 2. Cấu trúc mã nguồn
- `index.html`: Trang khảo sát công khai dành cho phụ huynh (không hiển thị nút quản lý/thống kê).
- `admin.html`: Trang quản lý riêng (biểu đồ thống kê trực tiếp từ Google Sheets, xuất Excel `.csv`, chỉnh sửa thông tin trường/lớp/giáo viên, tải ảnh giáo viên, tải `config.js`).
- `config.js`: Lưu thông tin trường, khối (Mầm non, Tiểu học), lớp, học kỳ, thang điểm, **bộ câu hỏi riêng của từng lớp** (`criteria`), danh sách giáo viên và `webhookUrl` của Google Apps Script.
- `app.js`: Logic chuyển bước, lưu nháp, nén ảnh đại diện giáo viên, gửi/đọc dữ liệu Google Sheets, xuất CSV.
- `styles.css`: Giao diện màu đỏ iSchool và bố cục đáp ứng (responsive) cho điện thoại.
- `images/`: Thư mục chứa ảnh giáo viên (`gv-1.jpg` ... `gv-8.jpg`) và ảnh mẫu `teacher-placeholder.svg`.

## 3. Cách tiếp tục làm việc trên máy tính khác
1. Cài đặt **Git** và **Antigravity** trên máy mới.
2. Tải dự án về máy:
   ```bash
   git clone https://github.com/tragiangischool/phieu-khao-sat-giao-vien.git
   ```
3. Mở thư mục `phieu-khao-sat-giao-vien` làm **Workspace** trong Antigravity.
4. Nhắn Antigravity đọc tệp `README.md` và `LICH-SU-PHIEN-LAM-VIEC.md` để nắm đầy đủ ngữ cảnh phiên làm việc trước, sau đó tiếp tục chỉnh sửa theo nhu cầu của bạn và `git push` để cập nhật lên GitHub Pages.

## Làm tiếp dự án ở tài khoản hoặc cuộc trò chuyện khác
Đọc `NHAT-KY-TRO-CHUYEN.md` (toàn bộ yêu cầu, hỏi đáp và việc còn lại) và `LICH-SU-PHIEN-LAM-VIEC.md` (chi tiết kỹ thuật). Hai file này chứa ngữ cảnh để tiếp tục mà không cần cuộc trò chuyện cũ.
