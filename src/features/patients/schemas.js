import { z } from 'zod';

const nameSection = z
  .string()
  .min(1, 'required')
  .regex(/^[\p{L}\s'-]+$/u, 'letters_only');

const phone = z.object({
  number: z.string().regex(/^\+?[0-9\s-]{6,20}$/, 'invalid_phone'),
  label: z.string().default('mobile'),
  is_primary: z.boolean().default(false),
});

export const patientSchema = z.object({
  name_1: nameSection,
  name_2: nameSection,
  name_3: nameSection,
  name_4: nameSection,
  name_5: nameSection,
  date_of_birth: z.string().optional().or(z.literal('')),
  gender: z.string().optional().or(z.literal('')),
  referral_source: z.string().optional().or(z.literal('')),
  address: z.string().optional().or(z.literal('')),
  father_occupation: z.string().optional().or(z.literal('')),
  mother_occupation: z.string().optional().or(z.literal('')),
  phones: z.array(phone).min(1, 'required'),
});
