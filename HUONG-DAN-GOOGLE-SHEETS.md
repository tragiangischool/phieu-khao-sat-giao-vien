# Hướng dẫn kết nối Form Khảo Sát với Google Sheets

Mặc định, nếu chưa cấu hình `webhookUrl`, kết quả khảo sát chỉ lưu tạm trên trình duyệt của người điền (`localStorage`). Để thu thập toàn bộ phản hồi của phụ huynh về một bảng tính Google Sheets duy nhất, hãy làm theo 5 bước sau:

## Bước 1: Tạo Google Sheets
1. Mở https://sheets.new để tạo một bảng tính mới (đặt tên ví dụ: `Kết quả khảo sát GV Kindy 5.2`).

## Bước 2: Dán mã Google Apps Script
1. Trên thanh menu của Google Sheets, chọn **Tiện ích mở rộng (Extensions)** → **Apps Script**.
2. Xóa toàn bộ mã mặc định trong `Code.gs`.
3. Copy toàn bộ nội dung file `google-apps-script.gs` và dán vào, sau đó nhấn **Ctrl + S** để lưu.

## Bước 3: Triển khai (Deploy) thành Web App
1. Bấm nút **Triển khai (Deploy)** ở góc trên bên phải → **Triển khai mới (New deployment)**.
2. Ở mục **Chọn loại (Select type)** (biểu tượng bánh răng), chọn **Ứng dụng web (Web app)**.
3. Thiết lập:
   - **Thực thi dưới dạng (Execute as):** `Tôi (Me)`
   - **Ai có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)`
4. Bấm **Triển khai (Deploy)** → **Cấp quyền truy cập (Authorize access)** → chọn tài khoản Google của bạn (nếu hiện cảnh báo *"Google hasn't verified this app"*, bấm **Advanced / Nâng cao** → **Go to ... (unsafe)** → **Allow**).
5. Copy đường dẫn **Web app URL** (dạng `https://script.google.com/macros/s/.../exec`).

## Bước 4: Gắn URL vào `config.js`
Mở file `config.js`, tìm mục `submission` và dán URL vừa copy vào:
```js
submission: {
  webhookUrl: "https://script.google.com/macros/s/DÁN_MÃ_CỦA_BẠN/exec"
},
```
Sau đó commit và push lên GitHub (GitHub Pages sẽ tự cập nhật sau ~1 phút).

## Bước 5: Kiểm tra dữ liệu
Mở link khảo sát `https://tragiangischool.github.io/phieu-khao-sat-giao-vien/`, điền thử 1 phiếu và bấm gửi. Mở lại Google Sheets sẽ thấy tự động xuất hiện 2 tab:
- **`TongHop`**: Mỗi lượt phụ huynh gửi là 1 dòng, hiển thị điểm trung bình từng giáo viên và góp ý.
- **`ChiTiet`**: Chi tiết điểm của từng tiêu chí theo từng giáo viên để dễ lọc/vẽ biểu đồ.
