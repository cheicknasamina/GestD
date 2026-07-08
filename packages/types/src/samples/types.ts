import { z } from 'zod';

export const SampleSchema = z.object({
  id: z.string().uuid(),
  nom: z.string().min(2),
  numeroLot: z.string(),
  dateExpiration: z.string(),
  quantiteInventaire: z.number().int().nonnegative(),
  description: z.string().optional(),
  dateCreation: z.string(),
  dateModification: z.string(),
});
export type Sample = z.infer<typeof SampleSchema>;

export const SampleDistributionSchema = z.object({
  id: z.string().uuid(),
  visiteId: z.string().uuid(),
  echantillonId: z.string().uuid(),
  quantite: z.number().int().positive(),
  delegueId: z.string().uuid(),
  distribueLe: z.string(),
});
export type SampleDistribution = z.infer<typeof SampleDistributionSchema>;

export const DistributeSampleInputSchema = z.object({
  echantillonId: z.string().uuid(),
  quantite: z.number().int().positive(),
});
export type DistributeSampleInput = z.infer<typeof DistributeSampleInputSchema>;
