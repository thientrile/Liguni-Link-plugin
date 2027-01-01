# Neko

**Chú mèo pixel đuổi theo con trỏ của bạn qua nhiều màn hình.**

![Trang Neko trong Liguni Link với các mẫu mèo](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/neko/page.png)

Mèo chạy theo con trỏ, ngồi lại khi con trỏ dừng, tự liếm lông rồi ngủ. Khi bạn chuyển sang máy tính khác, mèo chạy tới cạnh màn hình, cào nhẹ rồi xuất hiện bên kia. Bạn có thể chọn mẫu Neko, Tabby, Dog, mèo mặc định hoặc ảnh khung hình của riêng bạn.

## Cài đặt

Trong Liguni Link 3.4 trở lên, mở Plugin › Duyệt, chọn Cài đặt rồi khởi động lại Liguni Link. Cài plugin trên từng máy tính bạn muốn mèo ghé qua.

![Mèo chạy theo con trỏ từ máy này sang máy kia](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/neko/screens.png)

## Sử dụng

- **Gọi mèo** đưa mèo về máy này. **Chạy vòng quanh** cho mèo chạy quanh màn hình trong 10 giây.
- **Mẫu hiển thị**, **Kích thước** và **Tốc độ** được đồng bộ giữa các máy. **Chỉ hiện trên màn hình nền** để mèo đi phía sau cửa sổ.
- **Máy tính của bạn** cho biết Neko chạy ở đâu và lý do nếu không chạy.
- **Đường đi giữa các màn hình** được ghi nhớ khi con trỏ chuyển máy. Chọn **Xóa đường đi** để ghi nhớ lại.

Neko dùng một cửa sổ nhỏ để vẽ mèo, với mã nguồn trong `helper/`. Windows dùng PowerShell, macOS dùng `osascript`, Linux cần `python3` và GTK 3. Trên môi trường Wayland ngoài KDE, Neko chỉ thấy con trỏ khi nó ở trên cửa sổ X11. Plugin không truy cập Internet.

Quyền **Máy tính khác** dùng để chia sẻ vị trí, mẫu mèo và đường đi. Quyền **Chạy chương trình** dùng để mở cửa sổ vẽ mèo.

## Tác giả

Do [icariantk](https://github.com/icariantk) thực hiện. [The Neko Archive](https://bomvel.neocities.org/neko/) liệt kê ảnh Neko, Tabby và Dog là tác phẩm thuộc phạm vi công cộng.
