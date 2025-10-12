-- Migration to refactor video_lists table into videos table
-- This migration:
-- 1. Adds new columns to videos table
-- 2. Migrates data from video_lists to videos
-- 3. Drops the video_lists table

-- Step 1: Add new columns to videos table
ALTER TABLE "videos" ADD COLUMN "user_id" varchar(255);
ALTER TABLE "videos" ADD COLUMN "list_title" varchar(255);
ALTER TABLE "videos" ADD COLUMN "list_description" text;

-- Step 2: Migrate data from video_lists to videos
UPDATE "videos" 
SET 
  "user_id" = vl."user_id",
  "list_title" = vl."title",
  "list_description" = vl."description"
FROM "video_lists" vl
WHERE "videos"."video_list_id" = vl."id";

-- Step 3: Make new columns NOT NULL after data migration
ALTER TABLE "videos" ALTER COLUMN "user_id" SET NOT NULL;
ALTER TABLE "videos" ALTER COLUMN "list_title" SET NOT NULL;

-- Step 4: Drop the foreign key constraint
ALTER TABLE "videos" DROP CONSTRAINT IF EXISTS "videos_video_list_id_video_lists_id_fk";

-- Step 5: Drop the video_list_id column
ALTER TABLE "videos" DROP COLUMN "video_list_id";

-- Step 6: Drop the video_lists table
DROP TABLE "video_lists";
