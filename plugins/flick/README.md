# Flick: Hiệu ứng chuyển tệp

**Chín hiệu ứng khi hất hoặc kéo tệp sang thiết bị khác.**

![UFO, tên lửa, hố đen, cổng dịch chuyển, sao chổi, máy bay giấy, sóng biển, giông sét và bọt nước](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/styles.png)

![UFO đưa tệp qua bằng chùm sáng rồi bay đi](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/ufo.png)

![Tên lửa phóng từ mép màn hình và kéo tệp theo](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/rocket.png)

![Bọt nước trồi lên từ mép màn hình, ôm lấy tệp rồi vỡ](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/bubble.png)

![Hố đen đẩy tệp ra hoặc hút tệp vào](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/hole.png)

![Vòng lửa mở ra ở mép màn hình](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/portal.png)

![Sao chổi mang tệp qua cùng đuôi sáng](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/comet.png)

![Máy bay giấy lượn rồi đáp xuống, mở ra thành tệp](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/plane.png)

![Sóng biển mang tệp vào](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/wave.png)

![Tia sét mang tệp vào](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/flick/storm.png)

- Chín hiệu ứng toàn màn hình có thể hiển thị hình xem trước hoặc số lượng tệp. **Ngẫu nhiên** đổi hiệu ứng mỗi lần.
- Mỗi hiệu ứng có ánh sáng riêng. Tệp đi qua cổng dịch chuyển, xoáy nước, cơn giông, băng hoặc mây.
- Chọn hiệu ứng riêng khi kéo tệp qua mép màn hình. Tệp vẫn đi theo con trỏ trong lúc hiệu ứng phát.
- Điện thoại kết nối với máy tính này cũng hiển thị hiệu ứng mà không cần cài plugin trên điện thoại.
- Tệp vào và ra đúng theo mép hoặc góc màn hình đang dùng. Bạn có thể chỉnh màu, kích thước, tốc độ và lượng tia lửa, khói.
- Cửa sổ hiệu ứng chỉ tồn tại trong lúc chuyển tệp.

## Cài đặt và sử dụng

Trong Liguni Link 3.6 trở lên, vào **Plugin › Duyệt**, cài rồi khởi động lại. Cài trên từng máy bạn muốn dùng.

Vào **Chia sẻ tệp › Cài đặt › Hiệu ứng Flick**, chọn hiệu ứng và bấm **Gửi tệp**, **Nhận tệp** hoặc **Kéo tệp** để xem thử. Chọn **Mặc định của Liguni Link** để khôi phục ánh sáng mặc định. Để tắt, chọn **Không có** ở ô **Hiệu ứng** của app chính.

## Giới hạn

- Trên Linux cần X11 có trình tổng hợp hình ảnh. Wayland không cho ứng dụng vẽ đè lên màn hình.
- Khi Windows hoặc macOS tắt hiệu ứng động, tệp chỉ hiện dần và mờ đi.

## Kiểm tra

`TWINDESK_APP=<thư mục mã nguồn Liguni Link> node plugins/flick/test/test.js`

Ảnh minh họa hồ Moraine thuộc phạm vi công cộng, từ Wikimedia Commons.
