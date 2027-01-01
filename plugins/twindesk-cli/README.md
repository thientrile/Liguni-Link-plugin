# Liguni CLI

**Dùng Liguni Link từ cửa sổ dòng lệnh và tập lệnh.**

![Một số lệnh Liguni Link và kết quả](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/twindesk-cli/examples.png)

Liguni CLI cung cấp 24 lệnh cho bố cục, chuột, bàn phím, âm thanh, bộ nhớ tạm, tệp, chia sẻ màn hình và cài đặt. Lệnh hỗ trợ `--json`, mã thoát, theo dõi sự kiện bằng `watch` và tự hoàn thành trong shell. Có thể sửa bố cục và cài đặt khi Liguni Link đã đóng. Plugin liên lạc nội bộ trên cùng máy, không qua mạng.

## Cài đặt

1. Trong Liguni Link 3.4 trở lên, mở Chung › Plugin & mô-đun › Mở › Duyệt, cài plugin rồi khởi động lại Liguni Link.
2. Mở **Liguni CLI** ở thanh bên. Chọn **Thêm vào PATH** trên Windows hoặc **Thêm** trên macOS và Linux, rồi xác nhận.
3. Mở cửa sổ dòng lệnh mới và chạy `liguni help`.

Nếu bạn đã thêm lệnh tên cũ `twindesk`, lệnh đó vẫn chạy. Nút **Gỡ** xóa cả hai.

Trên Windows, plugin ghi `liguni.cmd` vào thư mục dữ liệu của plugin và thêm thư mục vào PATH của tài khoản hiện tại. Plugin giữ nguyên các mục khác và kiểu dữ liệu của PATH, đồng thời sao lưu PATH cũ vào `path-backup.json`. Trên macOS và Linux, plugin tạo `~/.local/bin/liguni`. Nếu shell không thấy lệnh, trang plugin hiển thị dòng cấu hình để bạn tự thêm. Bấm **Gỡ** trước khi gỡ cài đặt plugin.

![Danh sách các lệnh Liguni CLI](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/twindesk-cli/commands.png)

## Ví dụ

```
liguni status
liguni layout set "Work PC" left
liguni layout save desk
liguni mouse speed 1.5
liguni settings list
liguni kvm to Mac
liguni clipboard send "hello"
liguni send report.pdf --to "Work PC"
liguni share start --mode extend
liguni watch --json
liguni completion powershell
```

Mã thoát của lệnh gồm 0 (thành công), 1 (bị từ chối hoặc thất bại), 2 (sai cú pháp), 3 (cần Liguni Link đang chạy) và 4 (tệp cài đặt bị hỏng hoặc đang bận).

## Khi Liguni Link đã đóng

Lệnh đọc cài đặt, bố cục, thiết bị đã ghép đôi và màn hình đã biết từ tệp Liguni Link. Lệnh dùng cùng quy tắc kiểm tra với Liguni Link và lưu bản sao trong thư mục dữ liệu `backup`. Thay đổi có hiệu lực khi ứng dụng khởi động. Cài đặt đồng bộ giữa các máy vẫn có thể nhận giá trị từ máy kia khi kết nối lại.

Chuyển chuột và bàn phím, khóa con trỏ, kết nối, bộ nhớ tạm, gửi tệp, thông báo, điều khiển điện thoại, thao tác, plugin, theo dõi sự kiện và chia sẻ màn hình yêu cầu Liguni Link đang chạy. Dùng `liguni start --hidden` để khởi động trong nền. `share start` có thể tự khởi động Liguni Link.

## Môi trường chạy

Plugin chạy tệp chương trình Electron của Liguni Link ở chế độ Node.js bằng `ELECTRON_RUN_AS_NODE=1`. Lệnh không mở cửa sổ, Chromium hay tiến trình đồ họa và không cần cài Node.js riêng. Trên máy Windows 11 dùng Electron 44, `liguni status` mất khoảng 0,1 giây và dùng 41 MB trong lúc chạy. Lượt đầu sau một thời gian chờ có thể mất hơn một giây.

## Giới hạn

- Ghép đôi và bật tùy chọn cho phép thiết bị khác truy cập phải thực hiện trong cửa sổ Liguni Link. Lệnh không hiển thị khóa, token hay mật khẩu.
- Kết nối từng cặp hỗ trợ cạnh và độ lệch. Lưới, sơ đồ và `kvm to` dành cho chế độ nhiều thiết bị.
- Liguni Link không có cài đặt gia tốc con trỏ hoặc góc màn hình.
- cmd thay thế `%NAME%` trong nội dung nhập. Windows PowerShell có thể bỏ dấu ngoặc kép bên trong một từ. Trong trường hợp đó, truyền văn bản qua đầu vào chuẩn, ví dụ `Get-Content note.txt | liguni clipboard set -`.
- Liguni Link Portable tự giải nén lại mỗi lần chạy. Lệnh chỉ hoạt động khi Liguni Link Portable đang mở.

## Quyền riêng tư

Khi plugin đã bật và lệnh đã được thêm, Liguni Link lắng nghe qua một đường ống cục bộ (socket Unix trên macOS và Linux). Mỗi lần khởi động, Liguni Link lưu một khóa mới trong hồ sơ người dùng. Hai bên xác minh khóa mà không truyền khóa. Các chương trình chạy dưới tài khoản của bạn có thể đọc tệp này như các tệp hồ sơ khác.

## Kiểm thử

Chạy `node test/args.js` và tương tự với `install.js`, `online.js`, `offline.js`, `shells.js`, với `TWINDESK_APP` trỏ đến bản mã nguồn Liguni Link. Các bài kiểm thử không sửa PATH, Registry, hồ sơ người dùng hay dữ liệu Liguni Link.
