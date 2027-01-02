import loginData from "./login-data.json";

export type LoginCase = {
  tcId: string;
  label: string;
  account?: string;
  password?: string;
};

export const INVALID_LOGIN_CASES: LoginCase[] = loginData.invalidLoginCases;
export const EMPTY_LOGIN_CASES: LoginCase[] = loginData.emptyLoginCases;