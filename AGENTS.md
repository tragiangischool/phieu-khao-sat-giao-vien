# AGENTS.md — Quy tắc dự án Phiếu Khảo Sát Giáo Viên (iSchool)

Khi người dùng nhắn câu ngắn gọn như **"mở phiên làm việc tragiang"**, **"mở phiên làm việc tragiangischool"** hoặc **"làm tiếp form khảo sát"**:
1. Tự động chạy `git pull origin main` để đồng bộ bản mới nhất từ `https://github.com/tragiangischool/phieu-khao-sat-giao-vien.git`.
2. Đọc [LICH-SU-PHIEN-LAM-VIEC.md](./LICH-SU-PHIEN-LAM-VIEC.md) và [README.md](./README.md) để nắm toàn bộ lịch sử phiên làm việc, cấu hình Google Sheets (`1BmMUisBHUQpkP2ftLt6e5OfWHccfY0UH5B8StNdMDec`) và Google Apps Script Webhook.
3. Tóm tắt ngắn gọn trạng thái hiện tại cho người dùng (2 đường dẫn `index.html` & `admin.html`, Google Sheets) và hỏi người dùng muốn làm tiếp phần nào.
4. Mọi thay đổi mã nguồn sau khi hoàn tất cần commit và push lên `origin main` (`tragiangischool/phieu-khao-sat-giao-vien`).
