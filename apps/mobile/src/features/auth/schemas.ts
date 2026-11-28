import { z } from 'zod';

export const SignInSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
});
export type SignInFormValues = z.infer<typeof SignInSchema>;

export const SignUpSchema = z.object({
  displayName: z.string().trim().min(2).max(50),
  email: z.string().trim().email(),
  password: z.string().min(8),
});
export type SignUpFormValues = z.infer<typeof SignUpSchema>;

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().email(),
});
export type ForgotPasswordFormValues = z.infer<typeof ForgotPasswordSchema>;
