# Tự động hóa

**Chạy hành động trên máy tính và điện thoại khi thỏa các điều kiện bạn đặt.**

![Danh sách năm mục tự động hóa, với bốn mục đang bật](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/automations/automations.png)

## Cài đặt và bắt đầu

Trong Liguni Link 3.4 trở lên, vào Cài đặt chung › Tiện ích và mô-đun › Mở › Duyệt, rồi cài đặt và khởi động lại Liguni Link. Mở trang Tự động hóa trong thanh bên.

Trong *Mẫu có sẵn*, bạn có thể chọn một trong mười hai mẫu, chẳng hạn khóa máy khi bạn rời đi, tắt tiếng khi có cuộc gọi hoặc sao chép mã đăng nhập. Mẫu được thêm ở trạng thái tắt. Chọn *Tự động hóa mới* để tạo quy trình riêng và *Chạy thử* để thực hiện các bước với dữ liệu mẫu. Lịch sử ghi lý do mỗi lượt không chạy hoặc thất bại.

![Chỉnh sửa mẫu sao chép mã đăng nhập](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/automations/editor.png)
![Danh sách các mẫu có sẵn](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/automations/ready-made.png)

## Cách cấu hình

- **Khi** thiết bị kết nối, ngắt kết nối, đến gần hoặc rời xa, cuộc gọi thay đổi trạng thái, có tin nhắn hay thông báo, nhận tệp, mức pin hoặc trạng thái sạc thay đổi, máy khóa hoặc mở khóa, không có người dùng, kết nối Wi-Fi thay đổi, ứng dụng lên trước, nội dung được sao chép, nội dung phát bắt đầu hoặc dừng, bàn phím và chuột chuyển thiết bị, đến giờ đã chọn, đến lượt chạy định kỳ hoặc có người bấm phím tắt. Bạn cũng có thể bấm *Chạy ngay*.
- **Chỉ khi** thỏa mọi điều kiện hoặc một điều kiện về giờ, ngày, thiết bị, kết nối, pin, ứng dụng đang ở trước, mạng Wi-Fi, trạng thái khóa, giá trị hoặc biến.
- **Thực hiện** hành động của Deck hoặc điện thoại, báo, hỏi, cho chọn từ danh sách, chờ, rẽ nhánh, lặp, đặt biến, sao chép, mở liên kết, gửi tệp hoặc tin nhắn, trả lời, gọi, đổi cài đặt Liguni Link, chạy tự động hóa khác hoặc gọi địa chỉ web. Có thể chèn dữ liệu kích hoạt bằng `{sender}`, `{text}`, `{file}` và các biến tương tự.

## Giới hạn

- Bật Cuộc gọi, Tin nhắn và Thông báo trong Liguni Link nếu tự động hóa dùng chúng. Danh sách hiển thị mục đang tắt.
- Trên Wayland, tiện ích không biết cửa sổ nào ở trước và không nhận phím tắt toàn cục.
- Pin, Wi-Fi và ứng dụng kích hoạt theo thay đổi sau khi Liguni Link khởi chạy. Điều kiện cần dữ liệu mà hệ thống không cung cấp sẽ không được tính là thỏa.
- Nếu máy đang ngủ khi đến giờ chạy, mục đó bị bỏ qua hoặc chạy khi máy thức tùy cài đặt. Thay đổi đồng hồ thủ công được phát hiện trong vòng một giờ.
- Địa chỉ web không nhận tiêu đề HTTP hoặc mật khẩu của bạn. Tất cả các tự động hóa dùng chung giới hạn 20 SMS mỗi giờ.

## An toàn và quyền

- Dữ liệu từ tin nhắn, tên tệp và phản hồi web được xử lý như văn bản. Tiện ích có thể hiển thị, sao chép, lưu hoặc gửi văn bản đó. Tiện ích chỉ chèn giá trị vào URL sau dấu `?` và mã hóa trước khi chèn.
- Khi nhập tệp, Liguni Link hiển thị toàn bộ các bước trước khi thêm. Mục được thêm ở trạng thái tắt và hỏi trước bước nhạy cảm đầu tiên trong mỗi lượt cho đến khi bạn cho phép. Khi xuất, Liguni Link bỏ thông tin thiết bị nhưng vẫn giữ số, địa chỉ và văn bản trong các bước.
- Mặc định chạy một lượt mỗi lần, tối đa 20 lượt mỗi phút, 10 phút và 500 bước mỗi lượt. Có thể bỏ qua, đợi hoặc khởi động lại khi lượt trước còn chạy. Nếu một mục tự kích hoạt, Liguni Link trì hoãn một phút và tắt mục đó sau lần thứ ba. Có nút *Dừng tất cả* và *Tạm dừng tất cả*.
- Tiện ích cần quyền dùng hành động, theo dõi sự kiện và hỏi xác nhận. Tùy bước, tiện ích có thể dùng điện thoại, cài đặt Liguni Link, phím tắt, cửa sổ để chọn từ danh sách, thông báo, bảng tạm, trình chọn tệp và tên thiết bị. Internet chỉ được dùng cho địa chỉ trong bước gửi yêu cầu web.

Khi tất cả đang tắt, tiện ích không gắn bộ lắng nghe, đặt hẹn giờ hoặc gửi tin và dùng khoảng 1 MB bộ nhớ. Khi bật, tiện ích chỉ theo dõi sự kiện đang dùng. Các lịch chạy dùng chung một bộ hẹn giờ, được kiểm tra tối đa mỗi giờ cho tới lượt tiếp theo. Điều kiện chỉ được đọc khi cần.

## Kiểm thử

Chạy `node plugins/automations/test/engine.js` và `node plugins/automations/test/plugin.js`. Đặt `TWINDESK_APP` trỏ tới mã nguồn Liguni Link để kiểm tra với trình chạy tiện ích của Liguni Link.
