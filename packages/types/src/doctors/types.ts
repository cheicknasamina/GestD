import { z } from 'zod';

export const DoctorClassificationSchema = z.enum(['A', 'B', 'C']);
export type DoctorClassification = z.infer<typeof DoctorClassificationSchema>;

export const GeolocationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});
export type Geolocation = z.infer<typeof GeolocationSchema>;

export const DoctorSchema = z.object({
  id: z.string().uuid(),
  nom: z.string().min(2),
  specialite: z.string().min(2),
  classification: DoctorClassificationSchema,
  adresse: z.string(),
  telephone: z.string().optional(),
  email: z.string().email().optional(),
  geolocation: GeolocationSchema.optional(),
  heureVisitePreferee: z.string().optional(), // format "HH:MM"
  dateCreation: z.string(),
  dateModification: z.string(),
});
export type Doctor = z.infer<typeof DoctorSchema>;

export const CreateDoctorSchema = DoctorSchema.omit({
  id: true,
  dateCreation: true,
  dateModification: true,
});
export type CreateDoctorInput = z.infer<typeof CreateDoctorSchema>;
