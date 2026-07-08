import { z } from 'zod';
import { UserSchema } from '../auth/types';

export const RepresentativeProfileSchema = z.object({
  id: z.string().uuid(),
  utilisateurId: z.string().uuid(),
  utilisateur: UserSchema.optional(),
  matricule: z.string(),
  territoire: z.string(),
  estActif: z.boolean(),
  objectifMensuel: z.number().int().positive(),
  nombreVisitesActuel: z.number().int().nonnegative(),
  detailsVehicule: z.string().optional(),
});
export type RepresentativeProfile = z.infer<typeof RepresentativeProfileSchema>;

export const UpdateProfileSchema = z.object({
  territoire: z.string().min(2).optional(),
  detailsVehicule: z.string().optional(),
  objectifMensuel: z.number().int().positive().optional(),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
