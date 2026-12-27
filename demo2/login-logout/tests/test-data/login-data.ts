export type LoginCase = {
  tcId: string;
  label: string;
  account?: string;  // Bỏ trống (không khai báo) -> tự lấy tài khoản hợp lệ vừa tạo
  password?: string; // Bỏ trống (không khai báo) -> tự lấy mật khẩu hợp lệ vừa tạo
};

// Data-driven: LOGIN_02, LOGIN_03, LOGIN_07, LOGIN_08
export const INVALID_LOGIN_CASES: LoginCase[] = [
  {
    tcId: "LOGIN_02",
    label: "Tài khoản không tồn tại",
    account: "khong_ton_tai_99999",
  },
  {
    tcId: "LOGIN_03",
    label: "Sai mật khẩu",
    password: "SaiMatKhau@999",
  },
  {
    tcId: "LOGIN_07",
    label: "Tài khoản chứa khoảng trắng",
    account: "user name 123",
  },
  {
    tcId: "LOGIN_08",
    label: "Tài khoản chứa ký tự đặc biệt",
    account: "user@#$%!",
  },
];

// Data-driven: LOGIN_04, LOGIN_05, LOGIN_06
export const EMPTY_LOGIN_CASES: LoginCase[] = [
  {
    tcId: "LOGIN_04",
    label: "Bỏ trống Tài khoản",
    account: "",
  },
  {
    tcId: "LOGIN_05",
    label: "Bỏ trống Mật khẩu",
    password: "",
  },
  {
    tcId: "LOGIN_06",
    label: "Bỏ trống cả Tài khoản và Mật khẩu",
    account: "",
    password: "",
  },
];