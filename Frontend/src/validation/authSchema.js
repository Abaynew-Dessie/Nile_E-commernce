import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

const licenseSchema = z.any().superRefine((value, ctx) => {
  const file = value?.[0] ?? (value instanceof File ? value : null);

  if (!file) {
    ctx.addIssue({ code: 'custom', message: 'Business license is required' });
    return;
  }

  const hasValidExtension = /\.(pdf|png|jpe?g)$/i.test(file.name || '');
  if (!hasValidExtension) {
    ctx.addIssue({ code: 'custom', message: 'License must be a PDF, PNG or JPG file' });
  } else if (file.size > 5 * 1024 * 1024) {
    ctx.addIssue({ code: 'custom', message: 'License file must be smaller than 5MB' });
  }
});

// Login form: keep it lightweight (the server verifies the credentials).
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

// Step 1: Personal information (buyers and sellers).
export const personalInfoSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(80, 'Full name must be 80 characters or fewer')
      .regex(
        /^[A-Za-z\u1200-\u137F' .-]+$/,
        'Full name may only contain letters, spaces, hyphens, apostrophes and periods'
      ),
    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    gender: z.enum(['Male', 'Female'], { error: 'Please select a gender' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

// Step 2: Business information (sellers only).
export const businessInfoSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  location: z
    .string()
    .trim()
    .min(2, 'Location is required')
    .max(100, 'Location must be 100 characters or fewer'),
  shopName: z
    .string()
    .trim()
    .min(2, 'Shop name must be at least 2 characters')
    .max(100, 'Shop name must be 100 characters or fewer'),
  shopNumber: z
    .string()
    .trim()
    .min(1, 'Shop number / address is required')
    .max(50, 'Shop number must be 50 characters or fewer'),
  shopDescription: z
    .string()
    .trim()
    .max(500, 'Shop description must be 500 characters or fewer')
    .optional()
    .default(''),
  license: licenseSchema,
});

export const registerSchema = personalInfoSchema.and(businessInfoSchema);
