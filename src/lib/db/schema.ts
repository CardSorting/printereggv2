import { pgTable, serial, text, timestamp, integer, boolean, jsonb } from 'drizzle-orm/pg-core'

export const imageEditRequests = pgTable('image_edit_requests', {
  id: serial('id').primaryKey(),
  prompt: text('prompt').notNull(),
  imageUrl: text('image_url').notNull(),
  guidanceScale: integer('guidance_scale').default(3.5),
  numImages: integer('num_images').default(1),
  outputFormat: text('output_format').default('jpeg'),
  safetyTolerance: text('safety_tolerance').default('2'),
  aspectRatio: text('aspect_ratio'),
  syncMode: boolean('sync_mode').default(false),
  seed: integer('seed'),
  requestId: text('request_id'),
  status: text('status').default('pending'),
  result: jsonb('result'),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})