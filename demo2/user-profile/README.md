# User Profile Automation | CyberSoft Demo2

Bộ kiểm thử Playwright và TypeScript cho phần **User Profile** của Demo2. Phạm vi gồm xem hồ sơ, cập nhật thông tin, đổi mật khẩu và quản lý khóa học đã ghi danh. Các mã test bám theo [Google Sheets của nhóm](https://docs.google.com/spreadsheets/d/1AG-osS5zqRJWjXlY8MtPkii8SsW_wj8TbqUXXJvITwk/edit?gid=989432303#gid=989432303).

## Cài đặt và chạy

Yêu cầu Node.js 22 trở lên. Từ thư mục gốc của repo nhóm, chuyển vào thư mục Demo2 User Profile trước khi cài và chạy.

```powershell
cd demo2/user-profile
npm ci
npx playwright install chromium
npm run typecheck
npx.cmd playwright test
```

Mặc định, Playwright đăng ký một tài khoản học viên tổng hợp thuộc nhóm GP01 qua giao diện [Demo2](https://demo2.cybersoft.edu.vn/). Tài khoản có tên đăng nhập ngẫu nhiên. Có thể tạo `.env` từ `.env.example` để cấu hình URL, trình duyệt, chế độ headless và thời gian chờ. Playwright dùng Chromium mặc định. Nếu chọn Firefox hoặc WebKit, cài trình duyệt tương ứng bằng `npx playwright install <browser>`.

Để dùng tài khoản đã có, điền đủ năm biến `PROFILE_*`. Dùng tài khoản QA riêng với họ tên, email và số điện thoại khớp hồ sơ thực tế. Bộ kiểm thử cập nhật hồ sơ và mật khẩu qua giao diện, sau đó thử khôi phục giá trị gốc. Chạy một worker vì các ca dùng chung tài khoản trong một lượt.

| Lệnh | Mục đích |
| --- | --- |
| `npx.cmd playwright test` | Chạy toàn bộ 31 ca User Profile và bước thiết lập tài khoản |
| `npx.cmd playwright test --grep "@smoke"` | Chạy ba ca hiển thị hồ sơ, điều hướng và kiểm tra sau đăng xuất |
| `npx.cmd playwright test --headed` | Mở trình duyệt để quan sát các bước |
| `npx.cmd playwright show-report` | Mở báo cáo HTML của lần chạy gần nhất |

## Cấu trúc

- `pages/` chứa Page Object, bộ định vị và các thao tác qua giao diện. `BasePage` quản lý điều hướng và đồng bộ thao tác lưu với phản hồi.
- `tests/account.setup.ts` chuẩn bị tài khoản. Fixture trong `tests/profile.spec.ts` đăng nhập trước từng ca bằng ngữ cảnh trình duyệt độc lập.
- `tests/profile.spec.ts`, `tests/profile-sections.spec.ts` và `tests/guest.spec.ts` chứa kịch bản và assertion. Các bước được ghi bằng `test.step`. Locator và assertion tự chờ theo Playwright.
- `tests/data/profile.json` và `tests/data/profile-sections.json` chứa dữ liệu cập nhật, dữ liệu xác thực và khóa học mẫu.
- `playwright.config.ts` cấu hình dự án, trình duyệt, timeout, báo cáo và ảnh chụp lỗi.

## Phạm vi và Google Sheets

[Google Sheets test case](https://docs.google.com/spreadsheets/d/1pJEctCAaGdYS-Rt23nuiLyXsi_EnFIK7VH1PgyMZQ_8/edit#gid=39637274) của Tống Khánh Linh có 31 mã test trùng với mã trong Playwright. Tab **Test cases** có tiền điều kiện, bước thao tác, dữ liệu, kết quả mong đợi, kết quả thực tế và file test tương ứng.

- **Hồ sơ** gồm hiển thị thông tin, thẻ cá nhân, kỹ năng và chỉ số học tập, chuyển tab, nút Hồ sơ cá nhân và trạng thái sau đăng xuất.
- **Cập nhật** gồm họ tên, email, số điện thoại, xác thực dữ liệu, lưu sau tải lại và đóng biểu mẫu bằng nút Đóng hoặc dấu ×.
- **Mật khẩu** gồm cập nhật, đăng nhập lại, xác thực dữ liệu và các yêu cầu phụ thuộc vào trường mật khẩu hiện tại.
- **Khóa học** gồm danh sách trống, thẻ khóa đã ghi danh, tìm kiếm, xóa bộ lọc và hủy khóa học. Các ca này dùng tài khoản GP01 mới để chuẩn bị và dọn dữ liệu của khóa mẫu. Với tài khoản cấu hình sẵn, Playwright bỏ qua các ca cần dữ liệu ghi danh riêng.

## Báo cáo và demo

- Báo cáo HTML nằm ở `playwright-report/index.html`. Mở ca lỗi để xem các bước, assertion và ảnh chụp tự động. Nhật ký từng bước nằm ở `test-results/steps.jsonl`.
- Trong buổi demo, chạy nhóm smoke trước. Sau đó mở báo cáo toàn bộ để minh họa ca cập nhật còn dữ liệu sau khi tải lại và ca xác thực có lỗi.
- Hồ sơ nộp cùng nhóm gồm Google Sheets test case, repository công khai của nhóm chứa mã nguồn và slide thuyết trình chung. Khi đưa mã lên repository, giữ `.env`, `.auth/`, báo cáo và ảnh chụp chạy thử ở ngoài Git vì chúng có thể chứa dữ liệu tài khoản.
