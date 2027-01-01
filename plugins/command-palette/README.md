# Bảng lệnh

**Dùng một phím tắt để tìm và chạy thao tác trong Liguni Link.**

![Bảng lệnh khi mới mở](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/command-palette/home.png)

## Cài đặt và sử dụng

Trong Liguni Link 3.4 trở lên, vào Cài đặt chung › Tiện ích và mô-đun › Mở › Duyệt, rồi cài đặt và khởi động lại Liguni Link.

Mặc định, bấm Ctrl+Alt+Enter hoặc Ctrl+Shift+Space trên Mac để mở bảng trên ứng dụng đang dùng. Nhập từ khóa, dùng phím mũi tên để chọn và bấm Enter để chạy. Tab mở thêm thao tác, gồm cả ghim mục. Esc quay lại hoặc đóng. Dùng Ctrl hoặc Command với phím 1 đến 9 để chọn nhanh. Bảng lệnh hỗ trợ cả chuột.

Trang Bảng lệnh trong thanh bên cho phép đổi phím tắt, loại mục được tìm, kích thước và xóa lịch sử. Trang cũng báo nếu phím tắt bị ứng dụng khác dùng. Trên Wayland, thêm lệnh được hiển thị vào phím tắt hệ thống trong cài đặt bàn phím. Một số môi trường mở cửa sổ mà không chuyển tiêu điểm bàn phím cho nó.

## Mục có thể tìm

| Mục | Thao tác |
|---|---|
| Hành động `>` | Dùng tác vụ Deck trên máy tính hoặc điện thoại. Bảng lệnh yêu cầu từng giá trị cần thiết. |
| Thiết bị `>` | Kết nối thiết bị đã ghép đôi, mở màn hình, đổ chuông, khóa, gửi tệp hoặc bảng tạm, chuyển chuột và bàn phím. |
| Bố cục `>` | Chọn vị trí máy kia khi kết nối hai máy. Lưu, chọn lại hoặc xóa bố cục trong chế độ nhiều thiết bị. |
| Danh bạ `@` | Nhắn tin hoặc gọi. |
| Ứng dụng `/` | Mở trên máy tính hoặc mở ứng dụng điện thoại trong cửa sổ. |
| Tệp `?` | Tìm theo tên, mở tệp hoặc thư mục, gửi tệp hoặc sao chép đường dẫn. |
| Tệp mới nhất | Nhập `screenshots` hoặc `downloads`. Có thể thêm từ khóa như `downloads invoice`. |
| Nguồn | Khóa, ngủ, tắt màn hình, khởi động lại, tắt máy, đăng xuất (trừ Linux), ngủ đông (trừ Mac). |
| Cửa sổ | Neo theo nửa, phần tư hoặc phần ba màn hình, căn giữa, toàn màn hình, thu nhỏ, đưa sang màn hình tiếp theo hoặc đóng. |
| Nội dung đang phát | Phát, tạm dừng, chuyển bài và điều chỉnh âm lượng hoặc độ sáng. Ví dụ `volume 40` hoặc `brightness 70`. |
| Cài đặt và trang `#` | Đổi cài đặt Liguni Link hoặc mở trang tương ứng. |
| Thông báo `!` | Sao chép mã, trả lời, bấm nút của ứng dụng hoặc bỏ qua thông báo. |
| Bản sao gần đây `;` | Đưa nội dung vào bảng tạm hoặc dán vào ứng dụng trước đó. |
| Phép tính | Nhập `2*(3+4)` và bấm Enter để sao chép kết quả. |

Dấu ở đầu truy vấn lọc nhóm mục. Tìm kiếm xử lý từ đảo thứ tự, chữ thiếu dấu, từ viết tắt và một ký tự sai. Mục hay dùng hoặc dùng gần đây được ưu tiên. Mục ghim hiện trước khi bạn nhập.

Bảng lệnh hỏi trước khi gửi, gọi, dùng nút của ứng dụng trong thông báo, chạy tập lệnh hoặc chương trình tìm qua tệp, đóng cửa sổ, cho máy ngủ, khởi động lại, tắt máy, đăng xuất hoặc tắt cài đặt chỉ có thể bật lại trong Liguni Link.

![Đổi cài đặt trong bảng lệnh](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/command-palette/settings.png)
![Các thao tác với một liên hệ](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/command-palette/more.png)
![Xác nhận trước khi gửi tin nhắn](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/command-palette/question.png)

## Quyền riêng tư và giới hạn

- Tìm tệp theo tên trong thư mục cá nhân, bỏ qua thư mục ẩn và thư mục riêng của các ứng dụng. Hệ thống bắt đầu tìm khi bạn nhập ba chữ. Trên Mac, cần nhập `?` trước để macOS hỏi quyền xem thư mục. Giới hạn 20.000 tên hoặc năm giây, ưu tiên thư mục gần gốc.
- Danh bạ, thông báo, ứng dụng điện thoại, nội dung bảng tạm và tên tệp được giải phóng khi đóng bảng. Danh bạ chỉ được tải khi bắt đầu nhập hoặc khi có liên hệ đã ghim hay từng dùng. Lịch sử và mục ghim lưu cục bộ. Thiết bị, liên hệ và ứng dụng điện thoại lưu dưới dạng băm có muối. Không lưu thông báo, bảng tạm hay truy vấn. Bố cục bạn lưu chứa tên và mã thiết bị của nó. Tiện ích không gửi dữ liệu lên Internet.
- Danh bạ, ứng dụng điện thoại, trả lời và màn hình điện thoại cần Android và các quyền tương ứng trong Liguni Link. Cài đặt mở quyền cho thiết bị khác chỉ có thể bật từ trang Liguni Link.
- Nhập mã thiết bị Bluetooth hoặc thiết bị phát âm thanh khi được hỏi. Bỏ trống thiết bị phát để chuyển sang mục tiếp theo.
- Khi đóng, tiện ích chỉ giữ phím tắt. Cửa sổ tạo ở lần dùng đầu, ẩn khi đóng và được giải phóng sau ba phút không dùng.

Tiện ích dùng quyền cửa sổ, phím tắt, hành động, cài đặt Liguni Link, thiết bị và điện thoại. Nếu được cấp, tiện ích còn dùng quyền chọn tệp, chạy lệnh nguồn của hệ thống hoặc gửi thông báo về thao tác thất bại sau khi bảng đã đóng.

## Kiểm thử

```bash
TWINDESK_APP=<Liguni Link checkout> node plugins/command-palette/test/palette.test.js
TWINDESK_APP=<Liguni Link checkout> electron plugins/command-palette/test/window.js
```
