import { z } from 'zod';
import { GeolocationSchema } from '../doctors/types';

export const VisitStatusSchema = z.enum(['PLANIFIEE', 'ENREGISTREE', 'TERMINEE', 'ANNULEE']);
export type VisitStatus = z.infer<typeof VisitStatusSchema>;

export const VisitSchema = z.object({
  id: z.string().uuid(),
  delegueId: z.string().uuid(),
  medecinId: z.string().uuid(),
  datePlanifiee: z.string(), // ISO string date
  statut: VisitStatusSchema,
  notes: z.string().optional(),
  commentaires: z.string().optional(),
  heureArrivee: z.string().optional(),
  heureDepart: z.string().optional(),
  localisationArrivee: GeolocationSchema.optional(),
  imageSignature: z.string().optional(), // Base64 signature image
  dateCreation: z.string(),
  dateModification: z.string(),
});
export type Visit = z.infer<typeof VisitSchema>;

export const ScheduleVisitSchema = z.object({
  medecinId: z.string().uuid(),
  datePlanifiee: z.string(),
});
export type ScheduleVisitInput = z.infer<typeof ScheduleVisitSchema>;

export const CompleteVisitSchema = z.object({
  notes: z.string().optional(),
  commentaires: z.string().optional(),
  heureArrivee: z.string().datetime(),
  heureDepart: z.string().datetime(),
  localisationArrivee: GeolocationSchema,
  imageSignature: z.string().optional(),
});
export type CompleteVisitInput = z.infer<typeof CompleteVisitSchema>;
