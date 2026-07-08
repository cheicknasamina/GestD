import { z } from 'zod';

export const SyncOperationSchema = z.enum([
  'CREATE',
  'UPDATE',
  'DELETE',
  'CHECK_IN',
  'COMPLETE_VISIT',
]);
export type SyncOperation = z.infer<typeof SyncOperationSchema>;

export const SyncQueueItemSchema = z.object({
  id: z.string().uuid(),
  entityType: z.string(), // e.g. 'visits', 'samples'
  operation: SyncOperationSchema,
  payload: z.any(),
  timestamp: z.number(),
  attempts: z.number().int().nonnegative(),
  lastError: z.string().optional(),
});
export type SyncQueueItem = z.infer<typeof SyncQueueItemSchema>;

export const SyncResponseSchema = z.object({
  success: z.boolean(),
  processedIds: z.array(z.string().uuid()),
  errors: z
    .array(
      z.object({
        id: z.string().uuid(),
        error: z.string(),
      }),
    )
    .optional(),
});
export type SyncResponse = z.infer<typeof SyncResponseSchema>;
