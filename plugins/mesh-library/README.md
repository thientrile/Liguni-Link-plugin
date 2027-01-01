# Thư viện đa phương tiện

**Tìm kiếm nhạc và video từ mọi máy tính của bạn, tạo danh sách phát rồi phát trên máy bạn chọn.**

![Trang chủ Thư viện đa phương tiện với album, danh sách phát và nội dung đang phát](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/home.png)

## Tính năng

- **Một thư viện chung.** Mỗi máy tính chọn thư mục để chia sẻ. Tệp gốc giữ nguyên vị trí. Thư viện tự đọc lại thư mục đã thay đổi sau khi tệp mới được thêm.
- **Tìm ngay khi gõ.** Tìm trong tiêu đề, nghệ sĩ, album và thư mục. Có thể tìm không dấu và dùng thư viện khoảng 30.000 bài hát. Duyệt theo nghệ sĩ, album, thể loại, năm hoặc thư mục.
- **Phát trên nhiều máy tính.** Phát tệp có trên máy này ở máy khác, hoặc chuyển nội dung đang phát sang máy khác tại cùng thời điểm. Điều khiển được bằng phím đa phương tiện và điều khiển phát của hệ điều hành.
- **Danh sách phát.** Đồng bộ trên mọi máy tính.
- **Video.** Xem phim lẻ, phim bộ với các tập theo thứ tự, hoặc clip. Trình phát có chế độ toàn màn hình, phụ đề và các rãnh âm thanh trong tệp. Xem tiếp từ chỗ dừng trên bất kỳ máy tính nào.
- **Điện thoại.** Mở **Thư viện đa phương tiện** trong mục Plugin của Liguni Link trên Android, iPhone hoặc iPad. Duyệt, tìm kiếm, chọn máy phát và điều khiển từ điện thoại.
- **Tải xuống.** Lưu bài hát, album, video hoặc danh sách phát để phát khi máy chứa tệp đã tắt. Plugin tải trước các bài tiếp theo.
- **Chỉnh sửa thông tin.** Plugin suy ra thông tin thiếu từ tên tệp và thư mục. Chỉnh sửa từng bài hoặc nhiều bài cùng lúc. Có thể tra thông tin và ảnh bìa thiếu trên [MusicBrainz](https://musicbrainz.org).
- **Kiểm tra tệp.** Tìm bài hát trùng âm thanh dù tên khác nhau và phát hiện tệp bị hỏng.

Plugin hỗ trợ MP3, FLAC, M4A, AAC, Ogg, Opus và WAV. WMA cần [ffmpeg](https://ffmpeg.org) trên máy có tệp. MP4 và WebM phát trực tiếp. Video MKV, AVI, WMV, MPG, MOV, FLV và các định dạng khác cần ffmpeg trên máy có tệp để chuyển đổi trong khi xem. Việc trích ảnh và phụ đề trong tệp cũng cần ffmpeg.

## Cài đặt

Trong Liguni Link 3.6 trở lên, mở Chung › Plugin & mô-đun › Mở › Duyệt, chọn Cài đặt rồi khởi động lại Liguni Link. Cài plugin trên mỗi máy có tệp hoặc cần phát nội dung. Sau đó mở **Thư viện đa phương tiện** và bấm **Thêm thư mục**.

## Hình ảnh

![Nội dung đang phát ở chế độ phóng to](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/playing.png)
![Bài hát và hàng đợi](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/queue.png)
![Album từ mọi máy tính](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/albums.png)
![Kết quả tìm kiếm bài hát, album và video](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/search.png)
![Phim, phim bộ, clip và tên máy chứa từng tệp](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/videos.png)
![Danh sách nghệ sĩ trong giao diện sáng](https://raw.githubusercontent.com/thientrile/Liguni-Link-plugin/main/media/mesh-library/artists.png)

Nghệ sĩ, album và phim trong hình đều là ví dụ.

## Tệp và quyền truy cập

Plugin chỉ đọc tệp gốc. Thông tin chỉnh sửa được lưu trong thư viện. Khi bạn chọn thư mục trên ổ đĩa đám mây, plugin sẽ hỏi trước vì việc đọc thư mục đó tải một phần của mỗi tệp.

Các máy chia sẻ danh sách tệp qua kết nối Liguni Link. Mọi máy đã kết nối có plugin đều có thể xem và phát nội dung của thư viện. Để chặn một máy, chọn **Không cho phép** ở dòng của máy trong cửa sổ Plugin.

Khi bạn yêu cầu tra thông tin trên Internet, plugin gửi tiêu đề và tên nghệ sĩ còn thiếu thông tin tới MusicBrainz, khoảng một bài mỗi giây. Plugin không gửi tên tệp hay thông tin cá nhân. Ảnh bìa đến từ Cover Art Archive.

- **Máy tính khác** để chia sẻ thư viện, phát và tải tệp.
- **Cửa sổ** để mở trình phát và màn hình đang phát.
- **Tệp** để chọn thư mục cho thư viện.
- **Internet** để tra thông tin khi bạn yêu cầu. **Chạy chương trình** để dùng ffmpeg nếu đã cài.

## Giới hạn

Mỗi danh sách phát hoặc hàng đợi chứa tối đa 5.000 bài hát. Mỗi máy chuyển đổi đồng thời tối đa ba video. Plugin không hiển thị phụ đề dạng ảnh (Blu-ray và DVD). Mỗi máy phát hàng đợi riêng nên không phát đồng bộ một bài ở nhiều phòng. Điện thoại dùng để duyệt và điều khiển, còn nội dung được phát trên máy tính. Chia sẻ trong phạm vi mạng nội bộ mà Liguni Link kết nối được. Chuột và bàn phím được ưu tiên, nên tải tệp lớn hoặc xem video chất lượng cao có thể chậm trên Wi-Fi yếu.
