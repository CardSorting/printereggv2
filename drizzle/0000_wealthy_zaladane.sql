CREATE TABLE "image_edit_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"prompt" text NOT NULL,
	"image_url" text NOT NULL,
	"guidance_scale" integer DEFAULT 3.5,
	"num_images" integer DEFAULT 1,
	"output_format" text DEFAULT 'jpeg',
	"safety_tolerance" text DEFAULT '2',
	"aspect_ratio" text,
	"sync_mode" boolean DEFAULT false,
	"seed" integer,
	"request_id" text,
	"status" text DEFAULT 'pending',
	"result" jsonb,
	"error_message" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
