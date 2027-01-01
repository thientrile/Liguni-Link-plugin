# Gán phím

**Chơi game điện thoại bằng bàn phím, chuột hoặc tay cầm.**

![Trình chỉnh sửa với bố cục bắn súng trên hình minh họa](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/key-mapping/editor.png)

## Cài đặt

Trong Liguni Link 3.4 trở lên, vào Cài đặt chung › Tiện ích và mô-đun › Mở › Duyệt, rồi cài đặt và khởi động lại Liguni Link.

## Dùng trong cửa sổ điện thoại

1. Mở màn hình điện thoại hoặc một ứng dụng. Bấm nút tay cầm ở đầu cửa sổ.
2. Chọn bố cục trống hoặc mẫu bắn súng, MOBA, đua xe hay đi cảnh. Kéo nút điều khiển lên ảnh rồi bấm phím cần gán. Bấm chuột phải để xem thêm thao tác.
3. Lưu và đóng trình chỉnh sửa. Bố cục tự dùng khi mở lại ứng dụng đó. Bạn có thể lưu riêng các nút điều khiển cho màn hình ngang và dọc.

Phím `` ` `` (bên trái phím 1) chuyển giữa chơi và nhập văn bản. Có thể đổi trong Máy ảnh và điều khiển › Tay cầm.

![Bắt đầu bố cục cho ứng dụng mới](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/key-mapping/start.png)
![Khi chơi, phím hiện trên hình ảnh điện thoại](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/key-mapping/playing.png)

## Điều khiển và chia sẻ

Bố cục hỗ trợ chạm, chạm lặp lại, D-pad, ngắm và bắn, nhìn tự do, vuốt, thu phóng, xoay, di chuyển và kỹ năng MOBA, cuộn ở mép, cuộn và chuỗi thao tác chạm, chờ hoặc bấm phím. Có thể gán tối đa ba phím cùng lúc, nút chuột, con lăn, nút và cần trên tay cầm.

Tệp bố cục là JSON với `"format": "twindesk-keymap", "version": 1`. Vị trí nằm trong khoảng 0 đến 1, độ dài tính theo cạnh ngắn của ảnh. Tệp được kiểm tra trước khi dùng. Có thể nhập bố cục NectarLink và xuất tệp vào thư mục Tải xuống.

## Giới hạn

- Một số trò chơi trực tuyến cấm gán phím và có thể khóa tài khoản vi phạm. Hãy xem quy định của trò chơi trước.
- Cần gỡ lỗi không dây hoặc cáp USB để dùng nhiều ngón cùng lúc trên Android. Kết nối khác và iPhone chỉ hỗ trợ một ngón mỗi lần.
- Không mô phỏng cảm biến nghiêng. Hãy bấm phím chuyển chế độ khi điện thoại mở ô nhập văn bản.

## Kiểm thử

`node test/play.js`, `APP=<Liguni Link checkout> node test/model.js`, `APP=<Liguni Link checkout> <electron> test/editor-window.js [windows|linux|mac]`
