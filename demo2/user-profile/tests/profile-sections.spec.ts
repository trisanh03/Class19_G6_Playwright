import { expect } from '@playwright/test';
import { ProfilePage } from '../pages/profile.page';
import { test } from './support/profile-fixtures';
import data from './data/profile-sections.json';

test.beforeEach(async ({ account, accountPage, profile }) => {
  await test.step('Mở đúng hồ sơ của học viên QA', async () => {
    await accountPage.openProfile();
    await expect(profile.value('username')).toHaveText(account.username);
  });
});

test('USER-PROFILE-04 Hiển thị thẻ hồ sơ, kỹ năng và chỉ số học tập', async ({ profile }) => {
  await test.step('Đối chiếu các thành phần của tab Thông tin cá nhân', async () => {
    await expect(profile.profileButton).toBeVisible();
    await expect(profile.details.getByRole('heading', { name: 'Kĩ năng của tôi' })).toBeVisible();
    for (const skill of data.skills) {
      await expect(profile.details.getByRole('button', { name: skill, exact: true })).toBeVisible();
    }
    for (const label of data.statistics) {
      await expect(profile.details.getByRole('heading', { name: label, exact: true })).toBeVisible();
    }
  });
});

test('USER-PROFILE-05 Chuyển giữa Thông tin cá nhân và Khóa học', async ({ profile }) => {
  await test.step('Chuyển sang tab Khóa học', async () => {
    await profile.showCourses();
    await expect(profile.courses).toBeVisible();
    await expect(profile.details).toBeHidden();
  });
  await test.step('Quay lại tab Thông tin cá nhân', async () => {
    await profile.personalTab.click();
    await expect(profile.details).toBeVisible();
    await expect(profile.courses).toBeHidden();
  });
});

test('USER-PROFILE-06 Hành vi của nút Hồ sơ cá nhân từ tab Khóa học', async ({ profile, page }) => {
  await test.step('Quan sát giao diện sau khi bấm Hồ sơ cá nhân', async () => {
    await profile.showCourses();
    await expect(profile.courses).toBeVisible();
    await profile.profileButton.click();

    const visibleSection = await profile.courses.isVisible()
      ? 'Khóa học'
      : await profile.details.isVisible() ? 'Thông tin cá nhân' : 'không nhận diện được';
    test.info().annotations.push({
      type: 'Quan sát',
      description: new URL(page.url()).pathname + ' — tab hiển thị: ' + visibleSection,
    });
  });

  test.skip(true, 'Chưa có yêu cầu xác nhận nút Hồ sơ cá nhân phải chuyển sang tab nào.');
});


test('USER-UPDATE-06 Mở biểu mẫu và đối chiếu thông tin hiển thị', async ({ account, profile }) => {
  await test.step('Kiểm tra bốn trường nhập trong biểu mẫu Cập nhật', async () => {
    await profile.edit();
    await expect(profile.input('fullName')).toBeEditable();
    await expect(profile.input('email')).toBeEditable();
    await expect(profile.input('phone')).toBeEditable();
    await expect(profile.input('password')).toHaveAttribute('type', 'password');
    await expect(profile.save).toBeVisible();
    await expect(profile.value('username')).toHaveText(account.username);
    await expect(profile.editor.locator('input[name="taiKhoan"]')).toHaveCount(0);
  });
});

for (const scenario of data.closeEditor) {
  const control = scenario.control === 'icon' ? 'icon' : 'button';
  test(scenario.id + ' ' + scenario.title, async ({ account, profile }) => {
    await test.step('Nhập họ tên khác và đóng biểu mẫu mà không lưu', async () => {
      await profile.edit();
      await profile.input('fullName').fill(data.unsavedName);
      await profile.closeEditor(control);
    });
    await test.step('Tải lại và kiểm tra họ tên đã lưu', async () => {
      await profile.reload();
      await expect(profile.value('fullName')).toHaveText(account.fullName);
    });
  });
}

test('USER-COURSE-01 Xem tab Khóa học của tôi khi chưa đăng ký', async ({ profile }) => {
  test.skip(Boolean(process.env.PROFILE_USERNAME), 'Ca danh sách trống cần tài khoản GP01 mới.');
  await test.step('Kiểm tra tiêu đề, ô tìm kiếm và danh sách trống', async () => {
    await profile.showCourses();
    await expect(profile.courses.getByRole('heading', { name: 'Khóa học của tôi' })).toBeVisible();
    await expect(profile.courseSearch).toBeVisible();
    await expect(profile.cancelCourseButtons).toHaveCount(0);
  });
});

const courseTest = test.extend<{ courseCard: ReturnType<ProfilePage['courseCard']> }>({
  courseCard: async ({ account, profile }, use) => {
    test.skip(Boolean(process.env.PROFILE_USERNAME), 'Dùng tài khoản GP01 mới cho ca tự ghi danh và hủy khóa học.');
    const course = data.course;
    const card = profile.courseCard(course.title);

    try {
      await test.step('Ghi danh khóa mẫu và mở tab Khóa học', async () => {
        await profile.enrollInCourse(course.path);
        await profile.open(ProfilePage.path);
        await expect(profile.value('username')).toHaveText(account.username);
        await profile.showCourses();
        await expect(card).toBeVisible();
      });
      await use(card);
    } finally {
      await test.step('Dọn khóa học mẫu trên tài khoản QA', async () => {
        await profile.open(ProfilePage.path);
        await expect(profile.value('username')).toHaveText(account.username);
        await profile.showCourses();
        await expect(profile.courseSearch).toBeVisible();
        if (await card.isVisible()) {
          await profile.cancelCourse(course.title);
        }
      });
    }
  },
});

courseTest('USER-COURSE-02 Hiển thị thẻ khóa học đã ghi danh', async ({ courseCard }) => {
  await test.step('Kiểm tra tên, ảnh, mô tả, thông tin khóa và nút hủy', async () => {
    await expect(courseCard.getByRole('heading', { name: data.course.title, exact: true })).toBeVisible();
    await expect(courseCard.locator('img.imgNet')).toBeVisible();
    await expect(courseCard.locator('p').first()).toContainText(/\S/);
    await expect(courseCard).toContainText(/giờ/i);
    await expect(courseCard.getByRole('button', { name: 'Hủy khóa học', exact: true })).toBeVisible();
  });
});

courseTest('USER-COURSE-03 Lọc theo một phần tên khóa học', async ({ profile, courseCard }) => {
  await test.step('Nhập một phần tên và kiểm tra khóa học phù hợp', async () => {
    await profile.courseSearch.fill(data.course.matchedSearch);
    await expect(courseCard).toBeVisible();
    await expect(profile.cancelCourseButtons).toHaveCount(1);
  });
});

courseTest('USER-COURSE-04 Không hiển thị khóa học với từ khóa không khớp', async ({ profile, courseCard }) => {
  await test.step('Nhập từ khóa không xuất hiện trong tên khóa học', async () => {
    await profile.courseSearch.fill(data.course.unmatchedSearch);
    await expect(courseCard).toBeHidden();
    await expect(profile.cancelCourseButtons).toHaveCount(0);
  });
});

courseTest('USER-COURSE-05 Xóa từ khóa và khôi phục danh sách', async ({ profile, courseCard }) => {
  await test.step('Lọc ra danh sách trống rồi xóa từ khóa', async () => {
    await profile.courseSearch.fill(data.course.unmatchedSearch);
    await expect(courseCard).toBeHidden();
    await profile.courseSearch.clear();
    await expect(courseCard).toBeVisible();
  });
});

courseTest('USER-COURSE-06 Hủy khóa học và xác minh sau khi tải lại', async ({ account, profile, courseCard }) => {
  await test.step('Hủy khóa mẫu từ tab Khóa học', async () => {
    await profile.cancelCourse(data.course.title);
    await expect(courseCard).toBeHidden();
  });
  await test.step('Tải lại hồ sơ và kiểm tra khóa học đã biến mất', async () => {
    await profile.reload();
    await expect(profile.value('username')).toHaveText(account.username);
    await profile.showCourses();
    await expect(profile.courseSearch).toBeVisible();
    await expect(courseCard).toBeHidden();
  });
});
