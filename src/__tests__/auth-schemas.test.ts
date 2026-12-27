import {
  nameSchema,
  nationalNumber,
  passwordSchema,
  phoneSchema,
  signInSchema,
} from '@/lib/auth-schemas';

/** The first message per field, or an empty object if everything is fine. */
function errors(result: { error?: { issues: { path: PropertyKey[]; message: string }[] } }) {
  const issues = result.error?.issues ?? [];
  return Object.fromEntries(issues.toReversed().map((issue) => [issue.path[0], issue.message]));
}

test('sign in only needs both fields filled in', () => {
  expect(errors(signInSchema.safeParse({ username: 'austin', password: 'x' }))).toEqual({});
  expect(errors(signInSchema.safeParse({ username: ' ', password: '' }))).toEqual({
    username: 'Enter your username.',
    password: 'Enter your password.',
  });
});

test('names are trimmed, and usernames have no spaces', () => {
  expect(nameSchema.parse({ name: ' Sam Lee ', username: 'sam ' })).toEqual({
    name: 'Sam Lee',
    username: 'sam',
  });
  expect(errors(nameSchema.safeParse({ name: 'Al', username: 'sam lee' }))).toEqual({
    name: 'Use at least 3 characters.',
    username: 'Leave out the spaces.',
  });
});

test.each([
  ['short1', 'short1', { password: 'Use at least 8 characters.' }],
  ['longenough', 'longenough', { password: 'Add at least one number.' }],
  ['longenough1', '', { confirmPassword: 'Repeat your password.' }],
  ['longenough1', 'longenough2', { confirmPassword: 'The passwords are not the same.' }],
  ['longenough1', 'longenough1', {}],
  ['گذرواژه۱۲۳', 'گذرواژه۱۲۳', {}],
])('password %s, repeated as %s', (password, confirmPassword, expected) => {
  expect(errors(passwordSchema.safeParse({ password, confirmPassword }))).toEqual(expected);
});

test('both password problems show at the same time', () => {
  expect(errors(passwordSchema.safeParse({ password: 'short', confirmPassword: 'other' }))).toEqual(
    {
      password: 'Use at least 8 characters.',
      confirmPassword: 'The passwords are not the same.',
    },
  );
});

test.each(['20 666 13 13', '020-666 13 13', '۲۰ ۶۶۶ ۱۳ ۱۳'])('phone number %s', (phone) => {
  expect(phoneSchema.safeParse({ phone }).success).toBe(true);
  expect(nationalNumber(phone)).toBe('206661313');
});

test.each(['', '12', 'abc', '1234567890123'])('refuses phone number "%s"', (phone) => {
  expect(phoneSchema.safeParse({ phone }).success).toBe(false);
});
