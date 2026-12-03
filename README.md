# Xưởng phim bỏ túi (PWA, bản Gemini)

Giống bản Claude, nhưng phần AI chạy bằng Google Gemini. Giao diện, lưu dự án, xuất PDF, cài ra màn hình chính giữ nguyên.

## Khác bản Claude
- `api/ai.js` gọi Gemini (`generateContent`), dùng biến môi trường `GEMINI_API_KEY`.
- Mô hình mặc định `gemini-flash-latest`. Muốn cố định, đặt `GEMINI_MODEL`, ví dụ `gemini-2.5-flash`. Kiểm tra tên mô hình còn dùng được tại ai.google.dev/gemini-api/docs/models.

## QUAN TRỌNG: khóa API
- **Không dán khóa vào mã nguồn hoặc file `index.html`.** Ai mở trang cũng đọc được, rồi dùng tiền của bạn.
- Chỉ đặt khóa trong **Environment Variables** của Vercel (hoặc file `.env` trên máy, đã nằm trong `.gitignore`).
- Nếu khóa từng bị dán vào chỗ công khai (chat, ảnh chụp màn hình, kho mã), hãy tạo khóa mới tại aistudio.google.com/apikey rồi xóa khóa cũ.

## Đưa lên mạng bằng Vercel
1. Đưa thư mục lên GitHub rồi tạo dự án trên vercel.com, hoặc chạy `npx vercel` rồi `npx vercel --prod` trong thư mục này.
2. Trong **Project Settings, Environment Variables** thêm `GEMINI_API_KEY` và `ACCESS_CODE` (mã bí mật bạn tự đặt, để chỉ người có mã mới dùng được).
3. Deploy lại. Mở `https://ten-du-an.vercel.app`, lần đầu bấm tính năng AI thì nhập `ACCESS_CODE`.

## Chạy thử trên máy
Tạo `.env` theo `.env.example`, chạy `npx vercel dev`, mở `http://localhost:3000`.

## Cài lên điện thoại
- Android (Chrome): bấm “Cài đặt” trong app hoặc menu ba chấm, chọn “Cài đặt ứng dụng”.
- iPhone (Safari): nút Chia sẻ, chọn “Thêm vào MH chính”.

## Lưu ý
- Dự án lưu trong trình duyệt từng thiết bị, chưa đồng bộ giữa các máy.
- Gói miễn phí của Gemini có thể có giới hạn lượt và dữ liệu gửi lên có thể được dùng để cải thiện sản phẩm; xem điều khoản hiện hành của Google trước khi cho người dùng ngoài dùng.
- Chất lượng hình phác thảo và kịch bản có thể khác bản Claude; thử vài lần rồi chỉnh prompt trong `index.html` nếu cần.
- Sau khi sửa `index.html`, đổi `const V = 'xp-g1'` trong `sw.js` thành `xp-g2` để máy người dùng nhận bản mới.
