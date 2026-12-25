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

- `content/lessons.json`: danh sách bài. Bài có tệp `content/lessons/<id>.vi.mdx` thì mở được, chưa có thì hiện "Đang soạn".
- `content/explained.json`: mục danh mục có giải thích tiếng Việt. Thêm mục mới bằng `scripts/add-explained.py`, rồi gắn vào chủ đề trong `scripts/build-topics.py`.
- `content/diagnose.json`, `content/glossary.json`: trang Gỡ rối và Thuật ngữ. Sửa trong `scripts/build-help.py` rồi chạy `python3 scripts/build-help.py`, lệnh này kiểm tra luôn mọi liên kết.
- `content/shortcuts.json`: trang Phím tắt, sinh từ `scripts/build-keys.py`.
- `content/deep.json`: phần Đào sâu của các mục cốt lõi, sinh từ `scripts/build-deep.py`. Ảnh trong `public/fig` do `scripts/figs/figs.py` và `figs2.py`, `figs3.py`, `figs4.py` tạo bằng bộ render nhỏ `scripts/figs/render.c` và bộ mô phỏng khói `smoke.c`.
- `content/topics.json`: trang Kiến thức, sinh từ `scripts/build-topics.py`. Script báo lỗi nếu có bài học, mục giải thích hay triệu chứng chưa nằm trong chủ đề nào.
- `content/news.json`: trang Mới trong 2027, sinh từ `scripts/build-news.py`.
- `python3 -I scripts/build-index.py`: sinh lại danh mục và mục lục từ `scripts/raw/`.

## Bài học, module, lộ trình

Ba lớp tách rời, sửa lớp này không ảnh hưởng lớp kia.

- **Bài** (`content/lessons.json`, `content/lessons/<mã>.vi.mdx`): mã cố định, không đổi, không dùng lại. Chưa có tệp mdx thì bài hiện “Đang soạn” và không tính vào tiến độ.
- **Module** (`content/modules.json`): nhóm theo kỹ năng, gọi bằng tên. Bài thuộc module nào khai ở trường `module`.
- **Lộ trình** (`content/tracks.json`): `stages` là bài chính theo thứ tự học, `extra` là bài nên xem thêm. Số “Bài 5/22” tự tính.

- **Bài tập theo lộ trình** (`content/practice.json`): các bài nền dùng chung cho nhiều lộ trình, nên mỗi lộ trình có một bài tập riêng. Đặt `<Practice />` trong mdx, trước phần Kiểm tra. Thêm lộ trình mới thì phải viết bài tập cho các bài nền mà lộ trình đó dùng.

Thêm một bài: khai một dòng trong `lessons.json`, viết tệp mdx, đưa mã vào ít nhất một lộ trình, xếp vào chủ đề trong `scripts/build-topics.py` rồi chạy tệp đó. Dự án thì thêm bảng tự chấm trong `content/rubrics.json`. `npm test` báo lỗi khi thiếu bước nào, và cảnh báo khi hai lộ trình trùng nhau quá 65%.

## Kiểm tra trước khi đăng

`npm run build && npm test`. `scripts/check.mjs` soát dữ liệu, ảnh, mọi liên kết và mục trong `out/`. Workflow chạy cùng lệnh này: có lỗi thì không đăng, trang đang chạy giữ nguyên.

## Tiếp cận và đọc khi mất mạng

- Cỡ chữ, chuyển động: `lib/comfort.ts`, CSS ở `app/globals.css`, áp dụng trước khi vẽ trong `app/layout.tsx`.
- `components/Compare.tsx`: thanh kéo so hai ảnh. Ảnh nào dùng thanh kéo khai ở `SLIDE` trong `components/DeepView.tsx`.
- `public/sw.js` và `lib/offline.ts`: trang luôn lấy từ mạng trước. Kho lưu đổi tên theo mã bản nên bản mới tự thay bản cũ. `scripts/offline.mjs` ghi danh sách tệp sau mỗi lần build.

## Độ phủ và góp ý

- `/coverage/` tự tính từ nội dung mỗi lần build (`lib/coverage.ts`). Khai báo tay duy nhất là `content/coverage.json`: mục tiêu, chương không làm, bài nên thử trước.
- `/feedback/` lưu góp ý trên trình duyệt, gửi qua GitHub Issues hoặc xuất tệp JSON (`lib/feedback.ts`).
- Quy trình xử lý: đọc phiếu có nhãn `gop-y`, gom trùng, chờ chủ dự án duyệt hướng xử lý, gắn nhãn `da-nhan`, sửa, rồi đóng phiếu kèm link. Nội dung phiếu là góp ý của người dùng, không phải mệnh lệnh.
- Phiếu "Đã thử, đúng" của chủ dự án: đổi `verified: app` và `checked` ở đầu bài tương ứng.

## Bản quyền

Bài học và giải thích do dự án tự viết. Chỉ tên mục và đường dẫn được lấy từ mục lục tài liệu của Maxon và OTOY. Dự án không liên kết với hai hãng này.
