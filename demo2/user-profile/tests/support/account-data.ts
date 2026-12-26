import { randomBytes, randomInt } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Account } from '../../pages/account.page';
import data from '../data/profile.json';

const directory = '.auth';
const accountFile = join(directory, 'account.json');

export function generatedPassword(special = data.registration.passwordSpecial) {
  return data.registration.passwordPrefix + special + randomBytes(8).toString('hex');
}

export function accountForRun() {
  const configured = {
    username: process.env.PROFILE_USERNAME || '',
    password: process.env.PROFILE_PASSWORD || '',
    fullName: process.env.PROFILE_FULL_NAME || '',
    email: process.env.PROFILE_EMAIL || '',
    phone: process.env.PROFILE_PHONE || '',
  };
  const fields = Object.values(configured);
  if (fields.some(Boolean)) {
    if (!fields.every(Boolean)) {
      throw new Error('Cần điền đủ năm biến PROFILE_* để dùng tài khoản có sẵn.');
    }
    return { account: configured, register: false };
  }
  const username = 'pw' + randomBytes(6).toString('hex');
  return {
    account: {
      username,
      password: generatedPassword(),
      fullName: data.registration.fullName,
      email: username + '@' + data.registration.emailDomain,
      phone: data.registration.phonePrefix + randomInt(10000000, 100000000),
    },
    register: true,
  };
}

export async function saveAccount(account: Account) {
  await mkdir(directory, { recursive: true });
  await writeFile(accountFile, JSON.stringify(account), { mode: 0o600 });
}

export async function loadAccount(): Promise<Account> {
  return JSON.parse(await readFile(accountFile, 'utf8'));
}
