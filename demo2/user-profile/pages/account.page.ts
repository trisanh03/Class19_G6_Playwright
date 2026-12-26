import { BasePage } from './base.page';

export interface ProfileDetails {
  fullName: string;
  email: string;
  phone: string;
}

export interface Account extends ProfileDetails {
  username: string;
  password: string;
}

export class AccountPage extends BasePage {
  readonly loginForm = this.page.locator('form.formLoginUser');
  readonly registerPanel = this.page.locator('.sign-up-container');
  readonly profileLink = this.page.locator('a.infoHeader[href="/thongtincanhan"]');
  readonly signInLink = this.page.getByRole('link', { name: 'Đăng nhập', exact: true });
  readonly registrationNotice = this.page.getByText('Đăng kí thành công', { exact: true });

  async register(account: Account, group: string) {
    await this.open('/login');
    await this.page.locator('#signUp').click();
    await this.registerPanel.locator('[name="taiKhoan"]').fill(account.username);
    await this.registerPanel.locator('[name="matKhau"]').fill(account.password);
    await this.registerPanel.locator('[name="hoTen"]').fill(account.fullName);
    await this.registerPanel.locator('[name="email"]').fill(account.email);
    await this.registerPanel.locator('[name="soDT"]').fill(account.phone);
    await this.registerPanel.locator('[name="maNhom"]').selectOption(group);
    return this.submitForm(
      this.registerPanel.getByRole('button', { name: 'Đăng ký', exact: true }),
      'DangKy',
      'POST',
    );
  }

  async login(username: string, password: string) {
    await this.open('/trangchu');
    await this.signInLink.click();
    await this.loginForm.getByPlaceholder('Tài khoản', { exact: true }).fill(username);
    await this.loginForm.getByPlaceholder('Mật khẩu', { exact: true }).fill(password);
    return this.submitForm(
      this.loginForm.getByRole('button', { name: 'Đăng nhập', exact: true }),
      'DangNhap',
      'POST',
    );
  }

  async openProfile() {
    await this.profileLink.click();
  }

  async logout() {
    await this.profileLink.locator('.logout').click();
  }
}
