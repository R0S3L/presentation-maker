import { expect, it } from 'vitest';
import { LoginSchema, RegisterSchema } from '../schemas/auth';

it('регистрация учитывает минимум PocketBase, вход сохраняет проверку из задания', () => {
  const values = { email: 'demo@example.com', password: '123456', passwordConfirm: '123456' };
  expect(LoginSchema.safeParse(values).success).toBe(true);
  expect(RegisterSchema.safeParse(values).success).toBe(false);
  expect(RegisterSchema.safeParse({ ...values, password: '12345678', passwordConfirm: '12345678' }).success).toBe(true);
});

it('несовпадающие пароли отмечаются в поле подтверждения', () => {
  const result = RegisterSchema.safeParse({
    email: 'demo@example.com', password: '12345678', passwordConfirm: '87654321',
  });
  expect(result.error?.issues[0].path).toEqual(['passwordConfirm']);
});
