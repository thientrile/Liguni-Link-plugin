# Tác nhân AI

**Cho phép Claude, Cursor, Codex và các tác nhân AI khác dùng điện thoại và Liguni Link trong phạm vi bạn chọn.**

![Trang Tác nhân AI với hai tác nhân đã thêm](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/ai-agents/agents.png)

## Thiết lập

1. Trong Liguni Link 3.4 trở lên, vào Cài đặt chung › Tiện ích và mô-đun › Mở › Duyệt, rồi cài đặt tiện ích và khởi động lại Liguni Link.
2. Mở trang Tác nhân AI và bật *Cho phép tác nhân AI sử dụng Liguni Link*.
3. Trong *Thêm tác nhân*, nhập tên rồi sao chép cấu hình tương ứng. Khóa hiện trong 15 phút. Sau đó bạn cần tạo khóa mới để lấy cấu hình mới.
4. Bạn cũng có thể chọn *Cho phép tác nhân yêu cầu được thêm*. Cấu hình này không kèm khóa. Khi tác nhân yêu cầu kết nối, hãy đối chiếu mã của tác nhân với mã trong cửa sổ Liguni Link.

![Cài đặt quyền cho một tác nhân](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/ai-agents/permissions.png)
![Yêu cầu xác nhận trước khi tác nhân gửi tin nhắn](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/ai-agents/question.png)

## Quyền và hoạt động

- Chọn *Tắt*, *Hỏi* hoặc *Cho phép* cho từng quyền trên mọi thiết bị hoặc riêng từng thiết bị. Ban đầu, tác nhân chỉ thấy thiết bị đã kết nối. Các quyền còn lại phải hỏi hoặc đang tắt.
- Cửa sổ xác nhận hiển thị đầy đủ văn bản, số, đường dẫn hoặc giá trị. Quá thời gian chờ được tính là từ chối. Tác nhân tạm dừng sau ba lần từ chối trong 10 phút.
- Gọi điện, xóa, chạy tập lệnh, bấm phím, nhập văn bản và mở mục luôn phải hỏi. Gửi tin nhắn, phản hồi hoặc tệp, khóa máy, hành động khác và đổi cài đặt phải hỏi ít nhất một lần, kể cả khi đã đặt *Cho phép*.
- Bạn có thể giới hạn thiết bị và thư mục, đặt ngày hết hạn, tạm dừng hoặc gỡ tác nhân. Khi tác nhân đang làm việc, cửa sổ trạng thái có nút *Dừng*. Nhật ký *Hoạt động* lưu tác nhân nào đã làm gì, không ghi nội dung.
- Tiện ích mặc định ẩn mã dùng một lần và liên kết bên cạnh. Việc nhận diện dựa vào văn bản nên có thể bỏ sót. Nội dung do người khác viết được đánh dấu, và bạn vẫn cần đọc kỹ nội dung trong cửa sổ xác nhận.

## Kết nối và giới hạn

Tiện ích chạy máy chủ MCP tại 127.0.0.1, hỗ trợ bản 2026-07-28 và các bản dùng `initialize` từ 2024-11-05. Kết nối qua HTTP hoặc qua `bridge.js` dùng stdio. Máy chủ chỉ chạy khi bạn bật tiện ích và đã thêm tác nhân. Khóa được lưu dưới dạng băm và được hệ điều hành bảo vệ nếu có hỗ trợ. Yêu cầu từ trang web, dùng sai khóa, quá 1 MB hoặc vượt 120 yêu cầu một phút sẽ bị từ chối.

- Dữ liệu tác nhân đọc được gửi cho nhà cung cấp AI.
- Cài đặt quyền của Liguni Link được ưu tiên. iPhone không chia sẻ tin nhắn, cuộc gọi, danh bạ hoặc thông báo.
- Chương trình chạy dưới tài khoản của bạn có thể đọc khóa tác nhân trong cấu hình của nó hoặc khóa cổng trong thư mục Liguni Link.
- Nhiều tác nhân ngừng chờ sau 60 giây, nên Liguni Link mặc định chờ 50 giây. Nếu cần lâu hơn, hãy tăng thời gian ở cả hai bên.
- Tác nhân trên máy tính khác không thể kết nối.

## Kiểm thử

`TWINDESK_APP=<Liguni Link checkout> node plugins/ai-agents/test/permissions.js`. Có thể chạy tương tự với `server.js` và `bridge.js`.
