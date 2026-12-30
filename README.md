# Markdown Studio VN

Một không gian viết Markdown tiếng Việt: nhiều tài liệu, tự lưu cục bộ, xem trước trực tiếp, mục lục, sáng/tối, xuất Markdown / HTML và in PDF.

**Website:** https://shirmtry.github.io/markdown-studio-vn/

## Chạy trên máy

Yêu cầu Node.js 24 trở lên.

```sh
npm ci
npm run build
npm start
# http://127.0.0.1:4311
```

```sh
npm test
# Nếu máy chưa có trình duyệt: npx playwright install chromium
```

## Chức năng

- Tạo, tìm, đổi tên và chuyển giữa nhiều tài liệu; tự lưu vào localStorage.
- Soạn bằng CodeMirror, phím tắt Ctrl/Cmd+B, I, S; chèn bảng, checklist, liên kết, khối mã.
- Xem trước Markdown, bảng và checklist; mục lục theo tiêu đề.
- Mở file .md/.txt; tải .md, HTML độc lập; in hoặc lưu PDF qua hộp thoại trình duyệt.
- Sao lưu toàn bộ thư viện ra JSON, khôi phục bằng cách thêm tài liệu, giữ lại tài liệu đang có.
- Giao diện điện thoại, chế độ soạn/xem/song song và sáng/tối.

## Dữ liệu và giới hạn

Dữ liệu chỉ lưu trên trình duyệt/thiết bị hiện tại, không đồng bộ tài khoản. Hãy tải bản sao lưu trước khi xóa dữ liệu trình duyệt. Nếu hết dung lượng lưu, ứng dụng hiển thị trạng thái chưa lưu và vẫn cho tải tài liệu. File nhập tối đa 2 MB, bản sao lưu tối đa 20 MB.

HTML trong Markdown bị vô hiệu hóa, đầu ra được lọc bằng DOMPurify. Ảnh bên ngoài được hiển thị thành liên kết để việc mở tài liệu không tự gửi yêu cầu đến máy chủ ảnh. Không có analytics, font từ xa hoặc dịch vụ render bên ngoài.

Mã giao diện nâng cấp ở `web/`, build tạo `dist/`. Các file gốc được giữ để ghi nhận nguồn; GitHub Pages chỉ xuất bản `dist/` bằng workflow trong `.github/workflows/pages.yml`.

## Nguồn gốc và giấy phép

Clone và phát triển từ [jbt/markdown-editor](https://github.com/jbt/markdown-editor), mốc `58aa8bfe18c5a30af2c6fb08221b00b841688dd9`, tác giả James Taylor. Bản nâng cấp giữ lịch sử Git, giấy phép ISC và ghi nhận CodeMirror. README gốc ở [UPSTREAM.md](UPSTREAM.md). Danh sách thư viện và giấy phép ở [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

This software is released under the ISC License.

Original copyright and permission notices are retained.

See [LICENSE](LICENSE) for the complete text.
