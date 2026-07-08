import { z } from 'zod';

export const UserRoleSchema = z.enum(['ADMIN', 'REPRESENTATIVE', 'MANAGER', 'AUDITOR']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  nom: z.string().min(2),
  role: UserRoleSchema,
  dateCreation: z.date(),
  dateModification: z.date(),
});
export type User = z.infer<typeof UserSchema>;

export const LoginCredentialsSchema = z.object({
  email: z.string().email('Adresse e-mail invalide'),
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
});
export type LoginCredentials = z.infer<typeof LoginCredentialsSchema>;

export const SessionSchema = z.object({
  token: z.string(),
  user: UserSchema,
  expiresAt: z.string(),
});
export type Session = z.infer<typeof SessionSchema>;
