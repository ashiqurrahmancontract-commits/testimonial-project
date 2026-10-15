-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_testimonial_spaces" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "custom_message" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    "billing_status" TEXT NOT NULL DEFAULT 'FREE',
    "stripe_customer_id" TEXT,
    "stripe_subscription_id" TEXT,
    "billing_period_end" DATETIME
);
INSERT INTO "new_testimonial_spaces" ("created_at", "custom_message", "id", "slug", "title", "updated_at") SELECT "created_at", "custom_message", "id", "slug", "title", "updated_at" FROM "testimonial_spaces";
DROP TABLE "testimonial_spaces";
ALTER TABLE "new_testimonial_spaces" RENAME TO "testimonial_spaces";
CREATE UNIQUE INDEX "testimonial_spaces_slug_key" ON "testimonial_spaces"("slug");
CREATE UNIQUE INDEX "testimonial_spaces_stripe_customer_id_key" ON "testimonial_spaces"("stripe_customer_id");
CREATE UNIQUE INDEX "testimonial_spaces_stripe_subscription_id_key" ON "testimonial_spaces"("stripe_subscription_id");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
