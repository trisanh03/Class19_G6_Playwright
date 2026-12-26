import type { ProfileDetails } from './account.page';
import { BasePage } from './base.page';

type ProfileField = keyof ProfileDetails | 'username';

const profileFields = {
  username: 'Tài khoản:',
  fullName: 'Họ và tên:',
  email: 'Email:',
  phone: 'Số điện thoại:',
};

const inputNames = {
  fullName: 'hoTen',
  email: 'email',
  phone: 'soDT',
  password: 'matKhau',
};

export class ProfilePage extends BasePage {
  static readonly path = '/thongtincanhan';

  readonly heading = this.page.getByRole('heading', { name: 'Thông tin cá nhân', exact: true });
  readonly details = this.page.locator('#infoPersonal');
  readonly personalTab = this.page.getByRole('button', { name: 'Thông tin cá nhân', exact: true });
  readonly coursesTab = this.page.getByRole('button', { name: 'Khóa học', exact: true });
  readonly profileButton = this.page.getByRole('button', { name: 'Hồ sơ cá nhân', exact: true });
  readonly courses = this.page.locator('#infoCourse');
  readonly courseSearch = this.courses.getByPlaceholder('Tìm kiếm...', { exact: true });
  readonly cancelCourseButtons = this.courses.getByRole('button', { name: 'Hủy khóa học', exact: true });
  readonly editor = this.page.locator('#myModal');
  readonly currentPassword = this.editor.getByLabel(/mật khẩu hiện tại|current password/i);
  readonly save = this.editor.getByRole('button', { name: 'Hoàn thành', exact: true });
  readonly success = this.page.getByText('Cập nhật thành công', { exact: true });

  value(field: ProfileField) {
    return this.details.locator('p')
      .filter({ hasText: new RegExp('^' + profileFields[field]) })
      .locator('span');
  }

  input(field: keyof typeof inputNames) {
    return this.editor.locator(`input[name="${inputNames[field]}"]`);
  }

  async edit() {
    await this.details.getByRole('button', { name: 'Cập nhật', exact: true }).click();
    await this.editor.waitFor();
  }

  async fill(details: ProfileDetails, password: string) {
    await this.input('fullName').fill(details.fullName);
    await this.input('email').fill(details.email);
    await this.input('phone').fill(details.phone);
    await this.input('password').fill(password);
  }

  async closeEditor(control: 'button' | 'icon') {
    const close = control === 'icon'
      ? this.editor.getByRole('button', { name: '×', exact: true })
      : this.editor.getByRole('button', { name: 'Đóng', exact: true });
    await close.click();
    await this.editor.waitFor({ state: 'hidden' });
  }

  courseCard(title: string) {
    return this.courses.locator('.myCourseItem').filter({
      has: this.page.getByRole('heading', { name: title, exact: true }),
    });
  }

  async enrollInCourse(path: string) {
    await this.open(path);
    await this.page.getByRole('button', { name: 'Đăng ký', exact: true }).click();
    await this.page.getByText('Đăng kí thành công', { exact: true }).waitFor();
  }

  async cancelCourse(title: string) {
    const card = this.courseCard(title);
    await card.getByRole('button', { name: 'Hủy khóa học', exact: true }).click();
    await card.waitFor({ state: 'hidden' });
  }

  async showCourses() {
    await this.coursesTab.click();
  }

  async submitUpdate() {
    return this.submitForm(this.save, 'CapNhatThongTinNguoiDung', 'PUT');
  }
}
