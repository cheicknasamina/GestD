import { z } from 'zod';

export const CommandeStatusSchema = z.enum(['EN_ATTENTE', 'TRAITEE', 'ANNULEE']);
export type CommandeStatus = z.infer<typeof CommandeStatusSchema>;

export const CreateOrderSchema = z.object({
  produitId: z.string().uuid('Identifiant produit invalide'),
  etablissementSante: z
    .string()
    .min(2, 'Veuillez sélectionner ou saisir un établissement de santé'),
  nomDistributeur: z.string().min(2, 'Veuillez spécifier le nom du distributeur'),
  nombreBoites: z.number().int().positive('Le nombre de boîtes doit être supérieur à 0'),
});
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
