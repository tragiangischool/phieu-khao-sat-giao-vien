# NHẬT KÝ TRÒ CHUYỆN VÀ BÀN GIAO DỰ ÁN

> File này ghi lại toàn bộ yêu cầu của chủ dự án và những gì đã làm qua từng lượt trò chuyện với Claude, để có thể tải dự án về và **làm tiếp ở bất kỳ tài khoản/cuộc trò chuyện nào** mà không mất ngữ cảnh.
> **Quy ước:** sau mỗi lượt trò chuyện, Claude ghi thêm một mục ở cuối phần "Nhật ký theo từng lượt" và cập nhật `LICH-SU-PHIEN-LAM-VIEC.md` (chi tiết kỹ thuật). Mỗi lần Claude gửi link tải zip là bản đã có đủ ghi chú mới nhất.

## Cách làm tiếp ở tài khoản/cuộc trò chuyện mới
1. Tải file zip của dự án, giải nén. Nên đưa các file lên GitHub (`tragiangischool/phieu-khao-sat-giao-vien`) để có bản gốc an toàn.
2. Ở cuộc trò chuyện mới, đính kèm file zip và dán câu này (thay phần "..."):
   > Đây là dự án web khảo sát giáo viên (HTML/CSS/JS, dữ liệu lưu vào Google Sheets qua Apps Script). Hãy đọc `NHAT-KY-TRO-CHUYEN.md`, `LICH-SU-PHIEN-LAM-VIEC.md` và `README.md` để nắm toàn bộ ngữ cảnh, rồi giúp tôi làm tiếp: ... Sau mỗi lượt hãy cập nhật hai file nhật ký trong dự án và gửi lại file zip.
3. Lưu ý: Claude không tự nhớ cuộc trò chuyện cũ, mọi ngữ cảnh nằm trong các file ghi chú này, nên đừng xóa chúng.

## Thông tin chủ dự án (do chủ dự án cung cấp)
- Cán bộ phòng Văn hóa - Xã hội thuộc UBND phường; giao tiếp bằng tiếng Việt, cần giải thích đơn giản, từng bước.
- Dự án GitHub: https://github.com/tragiangischool/phieu-khao-sat-giao-vien (web HTML tĩnh, chạy GitHub Pages).
- Phiếu khảo sát mẫu ban đầu của nhà trường là một Microsoft Form (giáo viên + ảnh chân dung bên phải, bảng chấm 5 mức 10/9/8/7/0 điểm). Dự án này là bản web thay thế.
- Danh sách lớp (đã chốt ở lượt 8): **Mầm non** gồm Sunshine 1, Sunny 3, Nursery 1, Kindy 3.1, Kindy 3.2, Kindy 4.1, Kindy 4.2, Kindy 5.1, Kindy 5.2. **Tiểu học** gồm 1A, 2A, 3A, 3B, 4A, 5A. Không khảo sát THCS, THPT.
- Số giáo viên mỗi lớp: Mầm non 2 giáo viên/lớp, riêng Sunshine 1 và Nursery 1 có 3; Tiểu học khoảng 4 giáo viên/lớp. Một giáo viên có thể dạy nhiều lớp (cần nhập **cùng một tên** ở các lớp để điểm được gộp).

## Nhật ký theo từng lượt

### Lượt 1 - Hỏi về việc sửa dự án GitHub
- Chủ dự án hỏi có giúp sửa code dự án GitHub được không. Claude hỏi ngôn ngữ, mục tiêu và cách đưa code.

### Lượt 2 - Cung cấp link GitHub và file zip
- Dự án là HTML, muốn thêm tính năng và sửa giao diện. Claude không mở được GitHub (bị giới hạn truy cập), chủ dự án tải file zip lên.
- Claude đọc dự án: `index.html` (phiếu cho phụ huynh), `admin.html` (quản lý + thống kê), `config.js`, `app.js`, `styles.css`, `google-apps-script.gs`, các file hướng dẫn. Dự án của trường iSchool.

### Lượt 3 - Bộ câu hỏi riêng cho từng lớp, bỏ THCS/THPT
- Yêu cầu: mỗi lớp có bộ câu hỏi khác nhau; xóa khối THCS và THPT.
- Đã làm: bỏ 2 khối; mỗi lớp có `criteria` (homeroom/subject) trong `config.js`; thêm tab "Câu hỏi khảo sát" ở `admin.html` (soạn câu hỏi, sao chép từ lớp khác); thêm `configVersion` để trình duyệt bỏ cấu hình cũ; sửa Apps Script để số cột TC linh hoạt và bảng `TongHop`/`ThongKeTieuChi` đúng theo lớp.
- Các lớp ban đầu chỉ là bản sao của bộ câu hỏi cũ, chưa có câu hỏi thật.

### Lượt 4 - Bỏ ô "Bộ tiêu chí", ảnh to, đổi tên nút, thống kê chi tiết
- Bỏ ô chọn "Bộ tiêu chí" ở từng giáo viên (bộ câu hỏi tự theo chức danh: có chữ "Chủ nhiệm" thì dùng câu hỏi chủ nhiệm, còn lại dùng câu hỏi bộ môn).
- Phóng to ảnh giáo viên, nén ảnh tải lên nét hơn.
- Đổi tên nút "Chỉnh sửa GV" thành "Chỉnh sửa phiếu & GV".
- Thêm "Thống kê chi tiết từng tiêu chí" (số lượt, điểm TB, phân bố mức điểm từng câu của từng giáo viên; lọc theo khối, lớp, giáo viên; xuất CSV) đọc từ sheet `ChiTiet` qua `?action=criteria` của Apps Script.

### Lượt 5 - Ảnh to hơn như mẫu Microsoft Forms, số thứ tự câu, hỏi về nơi lưu dữ liệu
- Số thứ tự "Câu 1.", "Câu 2."... in đỏ đậm ở đầu mỗi câu; ảnh to hơn và bấm vào để phóng to.
- **Hỏi đáp quan trọng:**
  - *Dữ liệu phụ huynh lưu ở đâu?* Khi phụ huynh gửi phiếu, `app.js` gửi tới Google Apps Script (`submission.webhookUrl` trong `config.js`) và script ghi vào file Google Sheets (sheet `ChiTietPhieu`, `TongHop`, `ChiTiet`, `ThongKeTieuChi`) nằm trên Google Drive của tài khoản trường. Trình duyệt phụ huynh chỉ giữ thêm bản nháp/bản sao tạm. Dự án không liên quan đến Microsoft Forms hay Excel/OneDrive.
  - *Thay đổi thống kê có ảnh hưởng dữ liệu/form cũ không?* Không cần cập nhật dữ liệu cũ. Phần thống kê chỉ đọc dữ liệu. Chỉ khi dán lại `google-apps-script.gs` và triển khai phiên bản mới thì Sheets mới có thay đổi nhỏ (chèn thêm cột TC/cột giáo viên, vẽ lại `ThongKeTieuChi` thêm cột "Lớp"), các dòng cũ vẫn giữ nguyên. Nếu đổi nội dung một câu hỏi giữa đợt khảo sát thì thống kê tách thành hai dòng (câu cũ và mới).

### Lượt 6 - Ảnh chụp mẫu Microsoft Forms, hỏi cách làm tiếp bằng tài khoản khác
- Theo ảnh mẫu: đầu mỗi giáo viên có ô số thứ tự giáo viên, dòng "Chức danh: TÊN  LỚP ...", ảnh chân dung tỷ lệ 2:3 (210x315) bên phải; trên điện thoại ảnh chuyển lên trên. Phần chấm điểm giữ dạng nút bấm (chưa làm bảng ma trận như Microsoft Forms vì khó dùng trên điện thoại; có thể làm riêng cho máy tính nếu chủ dự án muốn).
- Đã thêm hướng dẫn bàn giao (xem phần đầu file này).

### Lượt 7 (gần nhất) - Thống kê theo từng giáo viên, cập nhật danh sách lớp, lưu tiến trình trong dự án
- Yêu cầu: thống kê **điểm trung bình của mỗi giáo viên**, vì giáo viên dạy nhiều lớp nên có nhiều phiếu; hỏi về thông báo "Google Apps Script chưa được cập nhật bản mới..."; cập nhật tên lớp và số giáo viên; lưu mọi tiến trình vào dự án sau mỗi lượt.
- **Bảng thống kê mới "Điểm trung bình theo giáo viên"**: mỗi giáo viên một dòng, gồm điểm TB từng lớp (kèm số phiếu), tổng phiếu và **điểm TB chung đã gộp tất cả các lớp** (trung bình có trọng số theo số phiếu). Sắp xếp theo điểm hoặc tên; lọc theo Khối/Lớp ở trên vẫn áp dụng. Giáo viên chưa có phiếu hiển thị ở cuối. Nguồn dữ liệu: điểm từng tiêu chí ở sheet `ChiTiet` nếu Apps Script đã cập nhật, nếu chưa thì dùng sheet `TongHop`.
- **Giải thích thông báo:** thông báo "Google Apps Script chưa được cập nhật bản mới..." nghĩa là trang đã kết nối được Google Sheets nhưng script đang chạy là **bản cũ**, chưa có phần trả dữ liệu từng tiêu chí, nên mục "Thống kê chi tiết từng tiêu chí" chỉ hiển thị dữ liệu thử trên trình duyệt. Cách xử lý: dán lại `google-apps-script.gs` vào Apps Script, Deploy > Manage deployments > Edit > New version. (Nếu máy thật sự mất mạng thì sẽ hiện thông báo khác: "Không kết nối được Google Sheets".) Bảng điểm trung bình theo giáo viên vẫn hoạt động với script cũ.
- **Danh sách lớp đã cập nhật** trong `config.js` đúng danh sách ở trên; các lớp mới có sẵn giáo viên mẫu (tên dạng "GV Chủ nhiệm 1 - KINDY 4.1", tiểu học: 1 GV chủ nhiệm + 3 GV bộ môn) và bộ câu hỏi sao chép từ Kindy 5.2. **Lớp Kindy 5.2 giữ nguyên 8 giáo viên thật** (có tên và số điện thoại); nếu lớp này thực tế chỉ có 2 giáo viên thì chủ dự án cần cho biết cần giữ những ai. `configVersion` tăng lên 3.

## Tình trạng hiện tại
- Giao diện phụ huynh: chọn Khối, Lớp, rồi chấm điểm từng giáo viên (ảnh lớn, "Câu n." đầu mỗi câu), gửi phiếu vào Google Sheets.
- Trang quản lý (`admin.html`): thống kê (điểm TB theo giáo viên, chi tiết từng tiêu chí, góp ý), chỉnh sửa phiếu & GV, soạn câu hỏi từng lớp, tải `config.js`, xuất CSV.

## Việc còn lại (theo thứ tự)
1. Đưa toàn bộ file mới lên GitHub.
2. Dán lại `google-apps-script.gs` vào Apps Script và triển khai phiên bản mới.
3. Nhập **tên giáo viên thật, số điện thoại, ảnh dọc tỷ lệ 2:3** cho từng lớp. Giáo viên dạy nhiều lớp phải nhập đúng cùng một tên.
4. Nhập **câu hỏi thật cho từng lớp** (hiện đều là bản sao câu hỏi cũ). Nên chốt câu hỏi trước khi gửi phụ huynh.
5. Cập nhật học kỳ, năm học trong `config.js` (hiện vẫn là HKI 2023-2024).
6. Gửi thử vài phiếu, kiểm tra Google Sheets và trang thống kê, xóa dòng thử rồi mới gửi cho phụ huynh.
