import { z } from 'zod';

import { toDigits } from '@/components/ui/otp-input';

/** The number without its country code: digits only, and without the 0 people type out of habit. */
export function nationalNumber(input: string) {
  return toDigits(input).replace(/^0/, '');
}

// One schema per screen. With a single schema for the whole sign-up, the check that both passwords
// match would not run until every other field, including the phone number, was filled in.

export const signInSchema = z.object({
  username: z.string().trim().min(1, 'Enter your username.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const nameSchema = z.object({
  name: z.string().trim().min(3, 'Use at least 3 characters.'),
  username: z
    .string()
    .trim()
    .min(3, 'Use at least 3 characters.')
    .regex(/^\S+$/, 'Leave out the spaces.'),
});

export const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .regex(/\p{Nd}/u, 'Add at least one number.'),
    confirmPassword: z.string().min(1, 'Repeat your password.'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'The passwords are not the same.',
    path: ['confirmPassword'],
    // Also show this while the password itself still has a problem.
    when: ({ value }) => Boolean((value as { confirmPassword?: string }).confirmPassword),
  });

export const phoneSchema = z.object({
  // Country code and number together may have 15 digits.
  phone: z
    .string()
    .refine(
      (value) => /^[1-9]\d{3,11}$/.test(nationalNumber(value)),
      'Enter a valid phone number.',
    ),
});
