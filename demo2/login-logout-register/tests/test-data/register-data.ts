import { randomInt } from "crypto";
import registerData from "./register-data.json";
import type { RegisterData, RegisterField } from "../../pages/RegisterPage";

export type DefaultValidUserConfig = {
  accountPrefix: string;
  fullName: string;
  password: string;
  emailDomain: string;
  phonePrefix: string;
  groupCode: string;
};

export const DEFAULT_VALID_USER: DefaultValidUserConfig = registerData.defaultValidUser;

export type EmptyRegisterCase = {
  tcId: string;
  field: RegisterField;
  label: string;
  expectedMessage: string;
};

export type InvalidRegisterCase = {
  tcId: string;
  field: RegisterField;
  label: string;
  value: string;
  expectedMessage: string | null;
};

export const EXPECTED_GROUP_OPTIONS: string[] = registerData.expectedGroupOptions;

export const EMPTY_REGISTER_CASES: EmptyRegisterCase[] =
  registerData.emptyRegisterCases as EmptyRegisterCase[];

export const INVALID_REGISTER_CASES: InvalidRegisterCase[] =
  registerData.invalidRegisterCases as InvalidRegisterCase[];


export function createValidRegisterData(): RegisterData {
  const randomNum = randomInt(100000, 1000000);
  const phoneSuffix = randomInt(100000, 1000000);
  const account = `${DEFAULT_VALID_USER.accountPrefix}${randomNum}`;

  return {
    account,
    fullName: DEFAULT_VALID_USER.fullName,
    password: DEFAULT_VALID_USER.password,
    email: `${account}@${DEFAULT_VALID_USER.emailDomain}`,
    phone: `${DEFAULT_VALID_USER.phonePrefix}${phoneSuffix}`,
    groupCode: DEFAULT_VALID_USER.groupCode,
  };
}