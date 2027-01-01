# Hiệu ứng chuyển máy

**Tám hiệu ứng khi con trỏ chuyển sang máy tính khác.**

![Thủy triều, cực quang, cánh hoa, chòm sao, hoa giấy, cột âm thanh, sương giá và đom đóm](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/crossing-animations/styles.png)

- Chọn nhiều màu, màu nhấn của hệ thống, một trong sáu màu có sẵn hoặc màu tùy chỉnh. Bạn có thể chọn thêm màu phụ và chỉnh kích thước, tốc độ.
- Khi con trỏ rời máy, đến máy hoặc chuyển qua phím tắt, mỗi thao tác có chuyển động riêng.
- Liguni Link nhận dữ liệu hiệu ứng một lần rồi tự phát. Plugin không chạy tác vụ nền giữa hai lần chuyển.

## Cài đặt và sử dụng

Trong Liguni Link 3.4 trở lên, vào **Plugin › Duyệt**, bấm **Cài đặt** rồi khởi động lại. Cài trên từng máy bạn muốn dùng.

Vào **Chuột › Cảm giác › Hiệu ứng chuyển máy**, chọn hiệu ứng và bấm **Rời máy** hoặc **Đến máy** để xem thử ở mép màn hình gần con trỏ. Ô màu cuối cùng trong hai bảng màu cho phép chọn màu tùy chỉnh. Chọn **Mặc định của Liguni Link** để quay lại hiệu ứng phát sáng, hoặc tắt công tắc hiệu ứng trên cùng trang.

## Giới hạn

- Trên Linux cần X11 có trình tổng hợp hình ảnh. Wayland không cho ứng dụng vẽ ở mép màn hình.
- Khi Windows hoặc macOS tắt hiệu ứng động, plugin không hiển thị hiệu ứng.

## Kiểm tra

`TWINDESK_APP=<thư mục mã nguồn Liguni Link> node plugins/crossing-animations/test/test.js`

Lấy cảm hứng từ [Beamer](https://github.com/kalkman-code/beamer). Mã và hiệu ứng được viết riêng cho plugin.
