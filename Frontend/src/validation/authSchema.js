import { z } from 'zod';

// Add loginSchema export here
export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export const personalInfoSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters long'),
  confirmPassword: z.string(),
  gender: z.enum(['Male', 'Female'], {
    errorMap: () => ({ message: 'Please select a gender' }),
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const businessInfoSchema = z.object({
  phone: z.string().min(9, 'Enter a valid phone number'),
  location: z.string().min(2, 'Location is required'),
  shopName: z.string().min(2, 'Shop name is required'),
  shopNumber: z.string().min(1, 'Shop number is required'),
  shopDescription: z.string().min(10, 'Provide a brief shop description (min 10 chars)'),
  license: z
    .any()
    .refine((files) => files && files.length > 0, 'Business license file is required'),
});