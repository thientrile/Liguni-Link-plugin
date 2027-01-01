# LocalSend

**Gửi và nhận tệp, thư mục và văn bản với thiết bị chạy LocalSend ngay trong Liguni Link.**

![Gửi văn bản tới một máy tính ở gần](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/localsend/send.png)

Plugin tương thích với [giao thức LocalSend](https://github.com/localsend/protocol) v2.2 và v1. Plugin chạy trên Windows, macOS và Linux, cả khi kết nối từng cặp và trong chế độ nhiều thiết bị. Điện thoại, máy tính bảng hoặc máy tính bên kia chỉ cần ứng dụng [LocalSend](https://localsend.org). Dữ liệu ở trong mạng nội bộ.

## Cài đặt

Trong Liguni Link 3.4 trở lên, mở Chung › Plugin & mô-đun › Mở › Duyệt, chọn Cài đặt rồi khởi động lại Liguni Link.

## Sử dụng

- **Gửi.** Chọn tệp, thư mục hoặc nhập văn bản. Chọn một hoặc nhiều thiết bị rồi bấm **Gửi**. Nếu danh sách chưa có thiết bị cần gửi, bấm **Tìm kiếm** hoặc nhập địa chỉ trong mục **Yêu thích**.
- **Nhận.** Bật **Nhận tệp và văn bản** để cho phép gửi đến máy này. Trước khi lưu tệp, LocalSend hỏi bạn muốn nhận tệp nào. Tệp được lưu vào thư mục nhận của Liguni Link hoặc thư mục bạn chọn. Văn bản đến xuất hiện trên trang LocalSend.
- **PIN.** Nếu bạn đặt mã, thiết bị gửi phải nhập mã trước. Nhập sai năm lần từ một thiết bị, hoặc sai 20 lần tổng cộng, sẽ phải chờ năm phút.
- **Yêu thích.** Plugin ghi nhớ khóa của thiết bị. Nếu khóa đổi, bạn phải xác nhận trước khi gửi. Khi bật tự động lưu tệp từ một thiết bị yêu thích, plugin kiểm tra khóa của thiết bị đó mỗi lượt.
- **Chia sẻ qua trình duyệt.** Dùng liên kết và mã PIN để cho phép thiết bị cùng mạng tải tệp mà không cần LocalSend. Kết nối này không được mã hóa và liên kết hết hạn sau 30 phút.

![Cài đặt nhận, thư mục lưu và mã PIN](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/localsend/receive.png)
![Hộp thoại xác nhận trước khi lưu tệp](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/localsend/question.png)

Các thiết bị, tên và tin nhắn trong ảnh đều là ví dụ.

## Nếu không tìm thấy thiết bị

- Tường lửa trên mạng riêng cần cho phép cổng TCP 53317 (hoặc cổng hiển thị trong plugin) và cổng UDP 53317. Plugin chỉ hiển thị hướng dẫn, không tự chỉnh tường lửa.
- Mạng khách và một số mạng công cộng tách các thiết bị khỏi nhau.
- Nếu ứng dụng LocalSend đang dùng cổng trên cùng máy, plugin sẽ chọn cổng trống kế tiếp và hiển thị số cổng.

## Hoạt động trên mạng

Plugin chỉ mở một cổng HTTPS và một socket UDP khi trang mở, đang bật nhận hoặc đang chia sẻ liên kết. Khi tắt nhận và rời trang, các cổng sẽ đóng sau khoảng 15 giây. Plugin thông báo địa chỉ máy ba lần trong hai giây khi khởi động và khi bấm **Tìm kiếm**, rồi chỉ thông báo lại khi mạng thay đổi. Chỉ **Tìm kiếm** mới hỏi từng địa chỉ (tối đa 254 địa chỉ mỗi mạng).

## Giới hạn

- Chỉ chấp nhận tệp bạn đang chờ vì tên thiết bị không đủ để xác thực. Thiết bị tắt mã hóa sẽ được đánh dấu và không thể tự động lưu tệp.
- Tối đa 5.000 tệp mỗi lượt. Plugin bỏ qua liên kết trong thư mục. Hãy mở liên kết chia sẻ của thiết bị khác bằng trình duyệt.
- Plugin kiểm tra giá trị băm nếu bên gửi cung cấp. Khi gửi, plugin không kèm giá trị băm.
- Văn bản nhận được giữ đến khi đóng Liguni Link. Lịch sử lưu 50 lượt truyền gần nhất.

## Mã nguồn và kiểm thử

`lib/proto.js` kiểm tra dữ liệu và tên tệp. `lib/server.js` nhận, `lib/save.js` lưu, `lib/send.js` gửi, `lib/discovery.js` tìm thiết bị, `lib/client.js` xác minh khóa, `lib/cert.js` quản lý chứng thư, `lib/share.js` chia sẻ tệp qua trình duyệt, `lib/app.js` dựng trang plugin và `ui/request.html` là hộp thoại xác nhận.

Chạy `TWINDESK_APP=<đường dẫn mã nguồn Liguni Link> node test/receive.js` và tương tự với `test/send.js`. Các bài kiểm thử chỉ dùng địa chỉ 127.0.0.1.
