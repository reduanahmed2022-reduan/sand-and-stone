ALTER TABLE "orders" ADD COLUMN "order_unit" text DEFAULT 'cft' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "truck_size_cft" integer;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "truck_count" integer;