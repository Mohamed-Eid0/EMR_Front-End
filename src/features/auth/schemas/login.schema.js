import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().min(1, 'required'),
  password: z.string().min(1, 'required'),
});

export const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, 'required'),
    new_password: z.string().min(8, 'min_length'),
    confirm_password: z.string().min(1, 'required'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'passwords_must_match',
    path: ['confirm_password'],
  });
