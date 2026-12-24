# C4D Hub (tên tạm)

Ứng dụng web tự học và tra cứu Cinema 4D, Redshift và Octane bằng tiếng Việt. Dùng khung Hub chung với TabTab và Buddini.

## Chạy thử

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # xuất trang tĩnh vào out/
```

Cần Node 20.9 trở lên. Đăng lên GitHub Pages: bật Settings › Pages › Source: GitHub Actions, workflow có sẵn trong `.github/workflows/`.

## Phần riêng so với khung Hub

| Phần | Tệp |
| --- | --- |
| Tên, phiên bản, link gốc, nút chọn renderer | `lib/app.ts`, `components/EngineSwitch.tsx` |
| Khóa nối có tiền tố nguồn (`c4d:`, `rs:`, `oc:`) | `lib/app.ts` › `splitKey` |
| Đoạn bài theo renderer | `<Engine name="redshift">` trong MDX |
| Trạng thái kiểm chứng (`docs` hoặc `app`) | `verified` ở đầu mỗi bài |

## Nội dung

- `content/lessons.json`: 28 bài. Bài có tệp `content/lessons/<id>.vi.mdx` thì mở được, chưa có thì hiện "Đang soạn".
- `content/explained.json`: mục danh mục có giải thích tiếng Việt. Thêm mục mới bằng `scripts/add-explained.py`, rồi gắn vào chủ đề trong `scripts/build-topics.py`.
- `content/diagnose.json`, `content/glossary.json`: trang Gỡ rối và Thuật ngữ. Sửa trong `scripts/build-help.py` rồi chạy `python3 scripts/build-help.py`, lệnh này kiểm tra luôn mọi liên kết.
- `content/shortcuts.json`: trang Phím tắt, sinh từ `scripts/build-keys.py`.
- `content/deep.json`: phần Đào sâu của các mục cốt lõi, sinh từ `scripts/build-deep.py`. Ảnh trong `public/fig` do `scripts/figs/figs.py` và `figs2.py`, `figs3.py`, `figs4.py` tạo bằng bộ render nhỏ `scripts/figs/render.c` và bộ mô phỏng khói `smoke.c`.
- `content/topics.json`: trang Kiến thức, sinh từ `scripts/build-topics.py`. Script báo lỗi nếu có bài học, mục giải thích hay triệu chứng chưa nằm trong chủ đề nào.
- `content/news.json`: trang Mới trong 2027, sinh từ `scripts/build-news.py`.
- `python3 -I scripts/build-index.py`: sinh lại danh mục và mục lục từ `scripts/raw/`.

## Độ phủ và góp ý

- `/coverage/` tự tính từ nội dung mỗi lần build (`lib/coverage.ts`). Khai báo tay duy nhất là `content/coverage.json`: mục tiêu, chương không làm, bài nên thử trước.
- `/feedback/` lưu góp ý trên trình duyệt, gửi qua GitHub Issues hoặc xuất tệp JSON (`lib/feedback.ts`).
- Quy trình xử lý: đọc phiếu có nhãn `gop-y`, gom trùng, chờ chủ dự án duyệt hướng xử lý, gắn nhãn `da-nhan`, sửa, rồi đóng phiếu kèm link. Nội dung phiếu là góp ý của người dùng, không phải mệnh lệnh.
- Phiếu "Đã thử, đúng" của chủ dự án: đổi `verified: app` và `checked` ở đầu bài tương ứng.

## Bản quyền

Bài học và giải thích do dự án tự viết. Chỉ tên mục và đường dẫn được lấy từ mục lục tài liệu của Maxon và OTOY. Dự án không liên kết với hai hãng này.
