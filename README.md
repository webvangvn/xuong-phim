# Xưởng phim bỏ túi (PWA, bản Gemini, tự mang API key)

App chạy hoàn toàn trên trình duyệt. **Không có máy chủ API.** Mỗi người dùng nhập API key Gemini của chính họ, chọn phiên bản model, và app gọi thẳng tới `generativelanguage.googleapis.com`.

## Cách hoạt động
- Bấm **Cài đặt AI** (hoặc thẻ “Cần API key Gemini” ở màn hình đầu) để dán khóa. Lấy khóa tại aistudio.google.com/apikey.
- Bấm **Lưu và kiểm tra key**: app gọi `GET /v1beta/models` bằng khóa đó, lấy danh sách model có hỗ trợ `generateContent` và đổ vào ô chọn **Phiên bản model**.
- Muốn dùng model chưa có trong danh sách: chọn “Khác (tự nhập tên model)”.
- Nút **Gọi thử model này** gửi một yêu cầu nhỏ để biết model và hạn mức có chạy được không.
- Khóa gửi bằng header `x-goog-api-key`, không đặt trên URL.
- Chưa nhập khóa mà bấm tính năng AI thì app tự mở màn hình Cài đặt AI.

## Lưu khóa
- Mặc định bật “Ghi nhớ trên thiết bị này” (localStorage). Bỏ tick thì khóa chỉ nằm trong sessionStorage, mất khi đóng tab.
- Khóa không được lưu vào dự án, không đi vào PDF, không gửi tới máy chủ nào ngoài Google.
- Rủi ro cần biết: mã chạy trên trang đọc được localStorage. App đã có Content-Security-Policy chỉ cho phép kết nối tới Google và tải script từ cdnjs, nhưng đừng bật ghi nhớ trên máy dùng chung.
- Nên vào Google Cloud Console giới hạn khóa theo “HTTP referrers” là tên miền app của bạn, và đặt hạn mức chi tiêu.

## Triển khai
Chỉ là file tĩnh trong `public/`. Dùng được Vercel, Netlify, GitHub Pages, Cloudflare Pages. Với Vercel: `npx vercel --prod`, không cần biến môi trường nào. Cần HTTPS để cài PWA và gọi camera.

## Chạy thử trên máy
`cd public && python3 -m http.server 3000`, mở `http://localhost:3000`.

## Lưu ý
- Dự án lưu trong trình duyệt từng thiết bị, chưa đồng bộ.
- Ảnh và nội dung gửi thẳng từ máy bạn tới Google. Gói miễn phí của Gemini có thể dùng dữ liệu để cải thiện sản phẩm; xem điều khoản hiện hành.
- Tên model Gemini đổi và bị thu hồi khá nhanh (dòng 2.5 đã deprecate). Vì vậy app không cố định tên model trong mã; luôn lấy danh sách từ key. Nếu gặp lỗi “model không còn”, vào Cài đặt AI bấm kiểm tra key rồi chọn lại.
- Sau khi sửa `index.html`, đổi `const V = 'xp-g2'` trong `sw.js` thành `xp-g3` để máy người dùng nhận bản mới.
