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
- `content/explained.json`: mục danh mục có giải thích tiếng Việt.
- `python3 -I scripts/build-index.py`: sinh lại danh mục và mục lục từ `scripts/raw/`.

## Bản quyền

Bài học và giải thích do dự án tự viết. Chỉ tên mục và đường dẫn được lấy từ mục lục tài liệu của Maxon và OTOY. Dự án không liên kết với hai hãng này.
